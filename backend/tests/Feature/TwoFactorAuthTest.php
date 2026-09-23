<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\User;
use App\Support\Totp;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class TwoFactorAuthTest extends TestCase
{
    use RefreshDatabase;

    private function user(array $attributes = []): User
    {
        $merchant = Merchant::factory()->create();

        return User::factory()->create(array_merge([
            'email' => 'owner@example.co.ke',
            'merchant_id' => $merchant->id,
            'role' => 'admin',
        ], $attributes));
    }

    private function enrolled(): array
    {
        $secret = Totp::generateSecret();
        $user = $this->user();
        $user->forceFill([
            'two_factor_enabled' => true,
            'two_factor_secret' => $secret,
            'two_factor_confirmed_at' => now(),
        ])->save();

        return [$user, $secret];
    }

    // ---------------------------------------------------------------- TOTP

    public function test_totp_matches_rfc6238_reference_vector(): void
    {
        // RFC 6238 Appendix B: secret "12345678901234567890" (ASCII), SHA1,
        // T = 59s -> 94287082. Truncated to 6 digits that is "287082".
        $secret = Totp::base32Encode('12345678901234567890');

        $this->assertSame('287082', Totp::code($secret, 59));
        $this->assertSame('081804', Totp::code($secret, 1111111109));
    }

    public function test_base32_round_trips(): void
    {
        $secret = Totp::generateSecret();

        $this->assertSame($secret, Totp::base32Encode(Totp::base32Decode($secret)));
    }

    public function test_totp_accepts_clock_drift_but_rejects_stale_codes(): void
    {
        $secret = Totp::generateSecret();
        $now = 1_700_000_000;

        // One period either side is tolerated ...
        $this->assertTrue(Totp::verify($secret, Totp::code($secret, $now - 30), $now));
        $this->assertTrue(Totp::verify($secret, Totp::code($secret, $now + 30), $now));

        // ... but two is not.
        $this->assertFalse(Totp::verify($secret, Totp::code($secret, $now - 120), $now));
        $this->assertFalse(Totp::verify($secret, '000000', $now));
        $this->assertFalse(Totp::verify($secret, '12345', $now));
    }

    // ----------------------------------------------------------- enrolment

    public function test_enable_then_confirm_turns_two_factor_on_and_returns_recovery_codes(): void
    {
        $user = $this->user();

        $enable = $this->actingAs($user)->postJson('/api/v1/auth/two-factor/enable');
        $enable->assertOk()->assertJsonStructure(['secret', 'otpauth_url']);

        $secret = $enable->json('secret');
        $this->assertStringContainsString('otpauth://totp/', $enable->json('otpauth_url'));

        // Not in force until confirmed.
        $this->assertFalse($user->fresh()->hasTwoFactorEnabled());

        $confirm = $this->actingAs($user)->postJson('/api/v1/auth/two-factor/confirm', [
            'code' => Totp::code($secret),
        ]);

        $confirm->assertOk()->assertJsonCount(User::RECOVERY_CODE_COUNT, 'recovery_codes');
        $this->assertTrue($user->fresh()->hasTwoFactorEnabled());
    }

    public function test_confirm_rejects_a_wrong_code(): void
    {
        $user = $this->user();
        $this->actingAs($user)->postJson('/api/v1/auth/two-factor/enable')->assertOk();

        $this->actingAs($user)
            ->postJson('/api/v1/auth/two-factor/confirm', ['code' => '000000'])
            ->assertStatus(422);

        $this->assertFalse($user->fresh()->hasTwoFactorEnabled());
    }

    public function test_secret_is_encrypted_at_rest_and_never_serialised(): void
    {
        [$user, $secret] = $this->enrolled();

        $raw = \DB::table('users')->where('id', $user->id)->value('two_factor_secret');
        $this->assertNotSame($secret, $raw, 'the secret must not be stored in plaintext');

        $this->assertArrayNotHasKey('two_factor_secret', $user->fresh()->toArray());
        $this->assertArrayNotHasKey('two_factor_recovery_codes', $user->fresh()->toArray());
    }

    // -------------------------------------------------------------- log in

    public function test_login_withholds_the_token_and_returns_a_challenge(): void
    {
        [$user, $secret] = $this->enrolled();

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $login->assertOk()
            ->assertJsonPath('two_factor_required', true)
            ->assertJsonStructure(['challenge', 'expires_in']);

        // Crucially: no access token was issued by the password alone.
        $this->assertNull($login->json('token'));

        $verify = $this->postJson('/api/v1/auth/two-factor/challenge', [
            'challenge' => $login->json('challenge'),
            'code' => Totp::code($secret),
        ]);

        $verify->assertOk()->assertJsonStructure(['user', 'token']);

        $this->withToken($verify->json('token'))
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', $user->email);
    }

    public function test_login_without_two_factor_still_returns_a_token_directly(): void
    {
        $user = $this->user();

        $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])
            ->assertOk()
            ->assertJsonPath('two_factor_required', false)
            ->assertJsonStructure(['user', 'token']);
    }

    public function test_challenge_rejects_a_wrong_code_and_burns_out_after_five_tries(): void
    {
        [$user] = $this->enrolled();

        $challenge = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->json('challenge');

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/auth/two-factor/challenge', [
                'challenge' => $challenge,
                'code' => '000000',
            ])->assertStatus(422);
        }

        $this->postJson('/api/v1/auth/two-factor/challenge', [
            'challenge' => $challenge,
            'code' => '000000',
        ])->assertStatus(429);
    }

    public function test_challenge_cannot_be_replayed(): void
    {
        [$user, $secret] = $this->enrolled();

        $challenge = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->json('challenge');

        $code = Totp::code($secret);

        $this->postJson('/api/v1/auth/two-factor/challenge', [
            'challenge' => $challenge,
            'code' => $code,
        ])->assertOk();

        $this->postJson('/api/v1/auth/two-factor/challenge', [
            'challenge' => $challenge,
            'code' => $code,
        ])->assertStatus(410);
    }

    public function test_an_unknown_challenge_is_rejected(): void
    {
        $this->postJson('/api/v1/auth/two-factor/challenge', [
            'challenge' => 'not-a-real-challenge',
            'code' => '123456',
        ])->assertStatus(410);
    }

    // ----------------------------------------------------- recovery codes

    public function test_a_recovery_code_signs_in_once_and_is_then_spent(): void
    {
        $user = $this->user();
        $this->actingAs($user)->postJson('/api/v1/auth/two-factor/enable');
        $secret = $user->fresh()->two_factor_secret;

        $codes = $this->actingAs($user)
            ->postJson('/api/v1/auth/two-factor/confirm', ['code' => Totp::code($secret)])
            ->json('recovery_codes');

        $recoveryCode = $codes[0];

        $challenge = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->json('challenge');

        $this->postJson('/api/v1/auth/two-factor/challenge', [
            'challenge' => $challenge,
            'recovery_code' => $recoveryCode,
        ])
            ->assertOk()
            ->assertJsonPath('used_recovery_code', true)
            ->assertJsonPath('recovery_codes_remaining', User::RECOVERY_CODE_COUNT - 1);

        // The same code must not work a second time.
        $challenge2 = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->json('challenge');

        $this->postJson('/api/v1/auth/two-factor/challenge', [
            'challenge' => $challenge2,
            'recovery_code' => $recoveryCode,
        ])->assertStatus(422);
    }

    public function test_recovery_codes_are_stored_hashed(): void
    {
        $user = $this->user();
        $codes = $user->generateRecoveryCodes();
        $user->save();

        $stored = $user->fresh()->two_factor_recovery_codes;

        $this->assertNotContains($codes[0], $stored);
        $this->assertTrue(Hash::check($codes[0], $stored[0]));
    }

    // ------------------------------------------------------------ disable

    public function test_disable_requires_the_password(): void
    {
        [$user] = $this->enrolled();

        $this->actingAs($user)
            ->postJson('/api/v1/auth/two-factor/disable', ['password' => 'wrong-password'])
            ->assertStatus(422);

        $this->assertTrue($user->fresh()->hasTwoFactorEnabled());

        $this->actingAs($user)
            ->postJson('/api/v1/auth/two-factor/disable', ['password' => 'password'])
            ->assertOk();

        $fresh = $user->fresh();
        $this->assertFalse($fresh->hasTwoFactorEnabled());
        $this->assertNull($fresh->two_factor_secret);
        $this->assertNull($fresh->two_factor_recovery_codes);
    }

    public function test_two_factor_endpoints_require_authentication(): void
    {
        $this->postJson('/api/v1/auth/two-factor/enable')->assertUnauthorized();
        $this->postJson('/api/v1/auth/two-factor/confirm', ['code' => '123456'])->assertUnauthorized();
        $this->postJson('/api/v1/auth/two-factor/disable', ['password' => 'x'])->assertUnauthorized();
    }
}
