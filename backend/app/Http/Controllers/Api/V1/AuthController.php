<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\MerchantResource;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\AuditLog;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    /** How long a half-finished (password-accepted) sign-in stays valid. */
    private const CHALLENGE_TTL = 300;

    /** Wrong codes allowed against a single challenge before it is burned. */
    private const MAX_CHALLENGE_ATTEMPTS = 5;

    /**
     * Register a user plus merchant workspace.
     */
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:12'],
            'country' => ['required', 'string', 'size:2'],
            'trading_name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
            'business_type' => ['nullable', 'string', Rule::in(['starter', 'registered'])],
            'is_developer' => ['nullable', 'boolean'],
        ]);

        return DB::transaction(function () use ($data): JsonResponse {
            $tradingName = trim((string) ($data['trading_name'] ?? ''))
                ?: trim("{$data['first_name']} {$data['last_name']}");

            $merchant = Merchant::create([
                'public_id' => 'mch_'.Str::lower(Str::random(6)),
                'trading_name' => $tradingName,
                'email' => $data['email'],
                'phone' => $data['phone'] ?? null,
                'country' => strtoupper($data['country']),
                'status' => 'pending',
            ]);

            // Start the compliance application with what sign-up already asked.
            $merchant->complianceProfile()->create([
                'country' => strtoupper($data['country']),
                'trading_name' => $tradingName,
                'business_type' => $data['business_type'] ?? null,
                'contact_name' => "{$data['first_name']} {$data['last_name']}",
                'contact_email' => $data['email'],
                'support_email' => $data['email'],
                'contact_phone' => $data['phone'] ?? null,
                'status' => 'draft',
            ]);

            $user = User::create([
                'name' => "{$data['first_name']} {$data['last_name']}",
                'email' => $data['email'],
                'password' => $data['password'],
                'merchant_id' => $merchant->id,
                'role' => 'admin',
                'is_developer' => $data['is_developer'] ?? null,
            ]);

            $token = $user->createToken('dashboard')->plainTextToken;

            return response()->json([
                'two_factor_required' => false,
                'user' => new UserResource($user->load('merchant')),
                'token' => $token,
            ], 201);
        });
    }

    /**
     * Sign in with rate limiting and audit logging.
     *
     * One email address may own several businesses, so the password is
     * checked against every row for the address. A single match signs straight
     * in; several matches without a `merchant_id` hint come back as a 409 with
     * the chooser list instead of guessing.
     */
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'merchant_id' => ['nullable', 'string'],
        ]);

        $throttleKey = 'login:'.Str::lower($data['email']).'|'.$request->ip();
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            return response()->json(['message' => 'Too many attempts. Try again later.'], 429);
        }

        $candidates = User::where('email', $data['email'])->with('merchant')->get();
        $matching = $candidates->filter(
            fn (User $row): bool => Hash::check($data['password'], $row->password)
        )->values();

        if ($matching->isEmpty()) {
            RateLimiter::hit($throttleKey, 300);
            AuditLog::create([
                'merchant_id' => null,
                'user_id' => null,
                'actor' => $data['email'],
                'action' => 'login_failed',
                'ip' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 255),
            ]);

            return response()->json(['message' => 'Invalid credentials.'], 401);
        }

        if (filled($data['merchant_id'] ?? null)) {
            $user = $matching->first(
                fn (User $row): bool => (string) $row->merchant?->public_id === (string) $data['merchant_id']
            );

            if (! $user) {
                RateLimiter::hit($throttleKey, 300);
                AuditLog::create([
                    'merchant_id' => null,
                    'user_id' => null,
                    'actor' => $data['email'],
                    'action' => 'login_failed',
                    'ip' => $request->ip(),
                    'user_agent' => substr((string) $request->userAgent(), 0, 255),
                ]);

                return response()->json(['message' => 'Invalid credentials.'], 401);
            }
        } elseif ($matching->count() > 1) {
            RateLimiter::clear($throttleKey);

            return response()->json([
                'multiple_businesses' => true,
                'businesses' => $matching->map(fn (User $row): array => [
                    'merchant_id' => $row->merchant?->public_id,
                    'trading_name' => $row->merchant?->trading_name ?? $row->email,
                ])->values(),
            ], 409);
        } else {
            $user = $matching->first();
        }

        RateLimiter::clear($throttleKey);

        // Password was right, but it is only the first factor. Hand back a
        // short-lived challenge instead of an access token: nothing the client
        // now holds can call the API until the second factor is proved.
        if ($user->hasTwoFactorEnabled()) {
            $challenge = Str::random(64);
            Cache::put(self::challengeKey($challenge), $user->id, self::CHALLENGE_TTL);

            AuditLog::create([
                'merchant_id' => $user->merchant_id,
                'user_id' => $user->id,
                'actor' => $user->email,
                'action' => 'login_two_factor_challenged',
                'ip' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 255),
            ]);

            return response()->json([
                'two_factor_required' => true,
                'challenge' => $challenge,
                'expires_in' => self::CHALLENGE_TTL,
            ]);
        }

        AuditLog::create([
            'merchant_id' => $user->merchant_id,
            'user_id' => $user->id,
            'actor' => $user->email,
            'action' => 'login_success',
            'ip' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 255),
        ]);

        return response()->json([
            'two_factor_required' => false,
            'user' => new UserResource($user->load('merchant')),
            'token' => $user->createToken('dashboard')->plainTextToken,
        ]);
    }

    /**
     * Second leg of sign-in: exchange a challenge plus a TOTP (or a recovery
     * code) for an access token.
     *
     * The challenge is consumed on success and on running out of attempts, so
     * a stolen challenge string cannot be replayed or ground down offline.
     */
    public function twoFactorChallenge(Request $request): JsonResponse
    {
        $data = $request->validate([
            'challenge' => ['required', 'string'],
            'code' => ['nullable', 'string'],
            'recovery_code' => ['nullable', 'string'],
        ]);

        if (blank($data['code'] ?? null) && blank($data['recovery_code'] ?? null)) {
            return response()->json([
                'message' => 'Enter the 6-digit code from your authenticator app.',
            ], 422);
        }

        $cacheKey = self::challengeKey($data['challenge']);
        $userId = Cache::get($cacheKey);

        if ($userId === null) {
            return response()->json([
                'message' => 'This sign-in attempt expired. Start again.',
            ], 410);
        }

        $user = User::find($userId);

        if (! $user || ! $user->hasTwoFactorEnabled()) {
            Cache::forget($cacheKey);

            return response()->json(['message' => 'This sign-in attempt is no longer valid.'], 410);
        }

        // Six digits is a small space, so cap guesses per challenge as well as
        // per IP. Five strikes burns the challenge and forces a fresh login.
        $attemptsKey = $cacheKey.':attempts';
        $attempts = (int) Cache::get($attemptsKey, 0);

        if ($attempts >= self::MAX_CHALLENGE_ATTEMPTS) {
            Cache::forget($cacheKey);
            Cache::forget($attemptsKey);

            return response()->json([
                'message' => 'Too many incorrect codes. Sign in again.',
            ], 429);
        }

        $usedRecoveryCode = false;

        if (filled($data['recovery_code'] ?? null)) {
            $verified = $user->consumeRecoveryCode($data['recovery_code']);
            $usedRecoveryCode = $verified;
        } else {
            $verified = $user->verifyTwoFactorCode($data['code']);
        }

        if (! $verified) {
            Cache::put($attemptsKey, $attempts + 1, self::CHALLENGE_TTL);

            AuditLog::create([
                'merchant_id' => $user->merchant_id,
                'user_id' => $user->id,
                'actor' => $user->email,
                'action' => 'two_factor_failed',
                'ip' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 255),
            ]);

            return response()->json([
                'message' => 'That code is not valid. Check your authenticator app and try again.',
                'attempts_remaining' => self::MAX_CHALLENGE_ATTEMPTS - ($attempts + 1),
            ], 422);
        }

        Cache::forget($cacheKey);
        Cache::forget($attemptsKey);

        AuditLog::create([
            'merchant_id' => $user->merchant_id,
            'user_id' => $user->id,
            'actor' => $user->email,
            'action' => $usedRecoveryCode ? 'two_factor_recovery_code_used' : 'login_success',
            'ip' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 255),
        ]);

        return response()->json([
            'user' => new UserResource($user->load('merchant')),
            'token' => $user->createToken('dashboard')->plainTextToken,
            'recovery_codes_remaining' => count($user->two_factor_recovery_codes ?? []),
            'used_recovery_code' => $usedRecoveryCode,
        ]);
    }

    private static function challengeKey(string $challenge): string
    {
        return '2fa:challenge:'.hash('sha256', $challenge);
    }

    /**
     * Current session user.
     */
    public function me(Request $request): UserResource
    {
        return new UserResource($request->user()->load('merchant'));
    }

    /**
     * Every business this email address can sign into, for the workspace
     * switcher. The signed-in row is flagged so the client can mark it.
     */
    public function businesses(Request $request): JsonResponse
    {
        $user = $request->user();

        $rows = User::where('email', $user->email)->with('merchant')->orderBy('id')->get();

        return response()->json([
            'businesses' => $rows->map(fn (User $row): array => [
                'merchant_id' => $row->merchant?->public_id,
                'trading_name' => $row->merchant?->trading_name ?? $row->email,
                'status' => $row->merchant?->status,
                'current' => $row->id === $user->id,
            ])->values(),
        ]);
    }

    /**
     * Add another business to the signed-in email address. The current
     * password must still be known, and the new workspace starts in review
     * exactly like a fresh signup. Returns a token already scoped to it.
     */
    public function storeBusiness(Request $request): JsonResponse
    {
        $data = $request->validate([
            'trading_name' => ['required', 'string', 'max:255'],
            'country' => ['required', 'string', 'size:2'],
            'password' => ['required', 'string'],
        ]);

        $user = $request->user();

        if (! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'That password is not correct.'], 422);
        }

        return DB::transaction(function () use ($request, $data, $user): JsonResponse {
            $merchant = Merchant::create([
                'public_id' => 'mch_'.Str::lower(Str::random(6)),
                'trading_name' => $data['trading_name'],
                'email' => $user->email,
                'country' => strtoupper($data['country']),
                'status' => 'pending',
            ]);

            $merchant->complianceProfile()->create([
                'country' => strtoupper($data['country']),
                'trading_name' => $data['trading_name'],
                'status' => 'draft',
            ]);

            $member = User::create([
                'name' => $user->name,
                'email' => $user->email,
                'password' => $data['password'],
                'merchant_id' => $merchant->id,
                'role' => 'admin',
            ]);

            AuditLog::create([
                'merchant_id' => $merchant->id,
                'user_id' => $member->id,
                'actor' => $user->email,
                'action' => 'business_created',
                'ip' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 255),
            ]);

            return response()->json([
                'merchant' => new MerchantResource($merchant),
                'user' => new UserResource($member->load('merchant')),
                'token' => $member->createToken('dashboard')->plainTextToken,
            ], 201);
        });
    }

    /**
     * Swap the session to a sibling business owned by the same email address.
     * Anything else answers 404, so one account can never wander into
     * another's workspace.
     */
    public function switchBusiness(Request $request): JsonResponse
    {
        $data = $request->validate([
            'merchant_id' => ['required', 'string'],
        ]);

        $user = $request->user();

        $target = User::where('email', $user->email)
            ->whereHas('merchant', fn ($query) => $query->where('public_id', $data['merchant_id']))
            ->with('merchant')
            ->first();

        if (! $target) {
            return response()->json(['message' => 'No business found for this account.'], 404);
        }

        AuditLog::create([
            'merchant_id' => $target->merchant_id,
            'user_id' => $target->id,
            'actor' => $user->email,
            'action' => 'business_switched',
            'ip' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 255),
        ]);

        return response()->json([
            'user' => new UserResource($target),
            'token' => $target->createToken('dashboard')->plainTextToken,
        ]);
    }

    /**
     * Update the signed-in user's own name and email. Role, merchant and
     * platform access are never mass-assignable here.
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')
                    ->where(fn ($query) => $query->where('merchant_id', $user->merchant_id))
                    ->ignore($user->id),
            ],
        ]);

        $user->fill($data);
        $user->save();

        AuditLog::create([
            'merchant_id' => $user->merchant_id,
            'user_id' => $user->id,
            'actor' => $user->email,
            'action' => 'profile_updated',
            'ip' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 255),
        ]);

        return response()->json(['user' => new UserResource($user->load('merchant'))]);
    }

    /**
     * Change the signed-in user's own password. The current password must
     * still be known, so a stolen session alone cannot lock the owner out.
     */
    public function changePassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:12', 'confirmed'],
        ]);

        $user = $request->user();

        if (! Hash::check($data['current_password'], $user->password)) {
            return response()->json(['message' => 'Your current password is not correct.'], 422);
        }

        $user->password = $data['password'];
        $user->save();

        AuditLog::create([
            'merchant_id' => $user->merchant_id,
            'user_id' => $user->id,
            'actor' => $user->email,
            'action' => 'profile_password_changed',
            'ip' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 255),
        ]);

        return response()->json(['message' => 'Password changed.']);
    }

    /**
     * Revoke the current access token.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Signed out.']);
    }
}
