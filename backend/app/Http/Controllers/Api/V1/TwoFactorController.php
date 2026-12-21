<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Support\Totp;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

/**
 * Enrolment and management of authenticator-app (TOTP) second factors.
 *
 * The step-up challenge at sign-in lives in AuthController, because it runs
 * before the user has a token and so cannot sit behind auth:sanctum.
 */
class TwoFactorController extends Controller
{
    /**
     * Begin enrolment: mint a secret and hand back the QR payload.
     *
     * Nothing is enforced yet — `two_factor_confirmed_at` stays null until
     * confirm() proves the user can actually generate codes from this secret.
     * Re-calling this replaces an unconfirmed secret, so a user who abandons
     * setup and starts again gets a clean one.
     */
    public function enable(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->hasTwoFactorEnabled()) {
            return response()->json([
                'message' => 'Two-factor authentication is already enabled.',
            ], 409);
        }

        $secret = Totp::generateSecret();
        $user->two_factor_secret = $secret;
        $user->two_factor_confirmed_at = null;
        $user->two_factor_enabled = false;
        $user->save();

        return response()->json([
            'secret' => $secret,
            'otpauth_url' => Totp::provisioningUri(
                $secret,
                $user->email,
                config('app.name', 'ICOLINK'),
            ),
        ]);
    }

    /**
     * Finish enrolment by proving the authenticator app is in sync.
     *
     * Recovery codes are returned here and only here — they are stored hashed,
     * so this response is the single chance to record them.
     */
    public function confirm(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string'],
        ]);

        $user = $request->user();

        if ($user->two_factor_secret === null) {
            return response()->json([
                'message' => 'Start two-factor setup before confirming.',
            ], 422);
        }

        if (! $user->verifyTwoFactorCode($data['code'])) {
            return response()->json([
                'message' => 'That code is not valid. Check your authenticator app and try again.',
            ], 422);
        }

        $recoveryCodes = $user->generateRecoveryCodes();
        $user->two_factor_enabled = true;
        $user->two_factor_confirmed_at = now();
        $user->save();

        $this->audit($request, 'two_factor_enabled');

        return response()->json([
            'message' => 'Two-factor authentication is on.',
            'recovery_codes' => $recoveryCodes,
        ]);
    }

    /**
     * Turn 2FA off. Requires the account password — losing a second factor is
     * a security downgrade, so possession of a live session is not enough.
     */
    public function disable(Request $request): JsonResponse
    {
        $data = $request->validate([
            'password' => ['required', 'string'],
        ]);

        $user = $request->user();

        if (! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'That password is not correct.'], 422);
        }

        $user->two_factor_enabled = false;
        $user->two_factor_secret = null;
        $user->two_factor_recovery_codes = null;
        $user->two_factor_confirmed_at = null;
        $user->save();

        $this->audit($request, 'two_factor_disabled');

        return response()->json(['message' => 'Two-factor authentication is off.']);
    }

    /**
     * Re-issue recovery codes, invalidating the previous set. Password-gated
     * for the same reason as disable().
     */
    public function recoveryCodes(Request $request): JsonResponse
    {
        $data = $request->validate([
            'password' => ['required', 'string'],
        ]);

        $user = $request->user();

        if (! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'That password is not correct.'], 422);
        }

        if (! $user->hasTwoFactorEnabled()) {
            return response()->json([
                'message' => 'Enable two-factor authentication first.',
            ], 422);
        }

        $codes = $user->generateRecoveryCodes();
        $user->save();

        $this->audit($request, 'two_factor_recovery_codes_regenerated');

        return response()->json(['recovery_codes' => $codes]);
    }

    private function audit(Request $request, string $action): void
    {
        $user = $request->user();

        AuditLog::create([
            'merchant_id' => $user->merchant_id,
            'user_id' => $user->id,
            'actor' => $user->email,
            'action' => $action,
            'ip' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 255),
        ]);
    }
}
