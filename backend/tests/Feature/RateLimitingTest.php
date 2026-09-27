<?php

namespace Tests\Feature;

use App\Models\ApiKey;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class RateLimitingTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, string> */
    private function apiKeyHeaders(Merchant $merchant): array
    {
        $secret = 'sk_test_'.str()->random(24);
        ApiKey::create([
            'merchant_id' => $merchant->id,
            'label' => 'Server',
            'prefix' => substr($secret, 0, 12).'…',
            'key_hash' => bcrypt($secret),
            'lookup_hash' => ApiKey::lookupHash($secret),
            'env' => 'test',
            'status' => 'active',
        ]);

        return ['Authorization' => "Bearer {$secret}"];
    }

    public function test_login_is_limited_per_email_and_says_when_to_retry(): void
    {
        config(['rate_limits.login.per_email' => 3]);

        foreach (range(1, 3) as $attempt) {
            $this->postJson('/api/v1/auth/login', ['email' => 'grace@example.co.ke', 'password' => 'wrong'])
                ->assertUnauthorized();
        }

        $this->postJson('/api/v1/auth/login', ['email' => 'grace@example.co.ke', 'password' => 'wrong'])
            ->assertTooManyRequests()
            ->assertHeader('Retry-After')
            ->assertJsonStructure(['message', 'retry_after'])
            ->assertJsonPath('retry_after', fn (int $seconds): bool => $seconds > 0 && $seconds <= 60);

        // Another account from the same IP is counted separately.
        $this->postJson('/api/v1/auth/login', ['email' => 'otieno@example.co.ke', 'password' => 'wrong'])
            ->assertUnauthorized();
    }

    public function test_login_is_limited_per_ip_across_emails(): void
    {
        config(['rate_limits.login.per_ip' => 2]);

        $this->postJson('/api/v1/auth/login', ['email' => 'a@example.co.ke', 'password' => 'x'])->assertUnauthorized();
        $this->postJson('/api/v1/auth/login', ['email' => 'b@example.co.ke', 'password' => 'x'])->assertUnauthorized();

        $this->postJson('/api/v1/auth/login', ['email' => 'c@example.co.ke', 'password' => 'x'])
            ->assertTooManyRequests();
    }

    public function test_sign_ups_are_limited_per_ip(): void
    {
        config(['rate_limits.register.per_minute' => 2]);

        $this->postJson('/api/v1/auth/register', [])->assertUnprocessable();
        $this->postJson('/api/v1/auth/register', [])->assertUnprocessable();

        $this->postJson('/api/v1/auth/register', [])->assertTooManyRequests();
    }

    public function test_the_hourly_sign_up_ceiling_holds_after_the_minute_resets(): void
    {
        config(['rate_limits.register.per_minute' => 2, 'rate_limits.register.per_hour' => 3]);

        $this->postJson('/api/v1/auth/register', [])->assertUnprocessable();
        $this->postJson('/api/v1/auth/register', [])->assertUnprocessable();
        $this->travel(2)->minutes();
        $this->postJson('/api/v1/auth/register', [])->assertUnprocessable();

        $this->postJson('/api/v1/auth/register', [])->assertTooManyRequests();
    }

    public function test_dashboard_users_are_limited_per_user(): void
    {
        config(['rate_limits.api.user' => 2]);
        $merchant = Merchant::factory()->create();
        $grace = User::factory()->create(['merchant_id' => $merchant->id]);
        $otieno = User::factory()->create(['merchant_id' => $merchant->id]);

        Sanctum::actingAs($grace);
        $this->getJson('/api/v1/auth/me')->assertOk()->assertHeader('X-RateLimit-Limit', '2');
        $this->getJson('/api/v1/auth/me')->assertOk()->assertHeader('X-RateLimit-Remaining', '0');
        $this->getJson('/api/v1/auth/me')->assertTooManyRequests();

        // A teammate has their own allowance.
        Sanctum::actingAs($otieno);
        $this->getJson('/api/v1/auth/me')->assertOk();
    }

    public function test_api_keys_get_their_own_larger_allowance(): void
    {
        config(['rate_limits.api.api_key' => 2, 'rate_limits.api.user' => 1]);
        $merchant = Merchant::factory()->create();
        $headers = $this->apiKeyHeaders($merchant);

        $this->getJson('/api/v1/payments', $headers)->assertOk()->assertHeader('X-RateLimit-Limit', '2');
        $this->getJson('/api/v1/payments', $headers)->assertOk();

        $this->getJson('/api/v1/payments', $headers)->assertTooManyRequests();
    }

    public function test_new_payments_are_limited_per_merchant(): void
    {
        config(['rate_limits.payments' => 1]);
        $merchant = Merchant::factory()->create();
        $headers = $this->apiKeyHeaders($merchant);

        $this->postJson('/api/v1/payments', ['amount' => 50000], $headers + ['Idempotency-Key' => 'A'])
            ->assertCreated();

        $this->postJson('/api/v1/payments', ['amount' => 50000], $headers + ['Idempotency-Key' => 'B'])
            ->assertTooManyRequests();

        // Reading payments isn't creating them.
        $this->getJson('/api/v1/payments', $headers)->assertOk();

        // Another merchant is unaffected.
        $this->postJson('/api/v1/payments', ['amount' => 50000], $this->apiKeyHeaders(Merchant::factory()->create()) + ['Idempotency-Key' => 'A'])
            ->assertCreated();
    }

    public function test_provider_callbacks_have_their_own_allowance(): void
    {
        config(['rate_limits.api.guest' => 1, 'rate_limits.callbacks' => 2]);

        // Unknown checkouts are answered, not throttled, within the callback allowance.
        $callback = ['Body' => ['stkCallback' => ['CheckoutRequestID' => 'ws_CO_1', 'ResultCode' => 0]]];
        $this->postJson('/api/v1/callbacks/daraja', $callback)->assertOk();
        $this->postJson('/api/v1/callbacks/daraja', $callback)->assertOk();

        $this->postJson('/api/v1/callbacks/daraja', $callback)->assertTooManyRequests();
    }

    public function test_expensive_exports_are_limited_per_merchant(): void
    {
        config(['rate_limits.heavy' => 1]);
        $merchant = Merchant::factory()->create();
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $merchant->id, 'role' => 'admin']));

        $this->postJson('/api/v1/reports', ['kind' => 'transactions'])->assertCreated();

        $this->postJson('/api/v1/reports', ['kind' => 'transactions'])->assertTooManyRequests();
    }

    public function test_list_endpoints_serve_at_most_100_rows_a_page(): void
    {
        $merchant = Merchant::factory()->create();
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $merchant->id]));

        $this->getJson('/api/v1/payments?per_page=100000')->assertOk()->assertJsonPath('meta.per_page', 100);
        $this->getJson('/api/v1/payments?per_page=0')->assertOk()->assertJsonPath('meta.per_page', 1);
    }
}
