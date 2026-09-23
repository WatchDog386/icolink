<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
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
            'trading_name' => ['nullable', 'string', 'max:255'],
        ]);

        return DB::transaction(function () use ($data): JsonResponse {
            $merchant = Merchant::create([
                'public_id' => 'mch_'.Str::lower(Str::random(6)),
                'trading_name' => $data['trading_name'] ?? "{$data['first_name']}'s Business",
                'email' => $data['email'],
                'country' => strtoupper($data['country']),
                'status' => 'pending',
            ]);

            $merchant->complianceProfile()->create([
                'country' => strtoupper($data['country']),
                'status' => 'draft',
            ]);

            $user = User::create([
                'name' => "{$data['first_name']} {$data['last_name']}",
                'email' => $data['email'],
                'password' => $data['password'],
                'merchant_id' => $merchant->id,
                'role' => 'admin',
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
     */
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $throttleKey = 'login:'.Str::lower($data['email']).'|'.$request->ip();
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            return response()->json(['message' => 'Too many attempts. Try again later.'], 429);
        }

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            RateLimiter::hit($throttleKey, 300);
            AuditLog::create([
                'merchant_id' => $user?->merchant_id,
                'user_id' => $user?->id,
                'actor' => $data['email'],
                'action' => 'login_failed',
                'ip' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 255),
            ]);

            return response()->json(['message' => 'Invalid credentials.'], 401);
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
     * Update the signed-in user's own name and email. Role, merchant and
     * platform access are never mass-assignable here.
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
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
