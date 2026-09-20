<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\AuditLog;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class AuthController extends Controller
{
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

        AuditLog::create([
            'merchant_id' => $user->merchant_id,
            'user_id' => $user->id,
            'actor' => $user->email,
            'action' => 'login_success',
            'ip' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 255),
        ]);

        return response()->json([
            'user' => new UserResource($user->load('merchant')),
            'token' => $user->createToken('dashboard')->plainTextToken,
        ]);
    }

    /**
     * Current session user.
     */
    public function me(Request $request): UserResource
    {
        return new UserResource($request->user()->load('merchant'));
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
