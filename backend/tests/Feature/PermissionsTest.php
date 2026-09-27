<?php

namespace Tests\Feature;

use App\Models\ApiKey;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * Team roles decide who may change what, as the dashboard's Roles page
 * says (App\Support\Permissions). Everyone can read.
 */
class PermissionsTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsRole(string $role): Merchant
    {
        $merchant = Merchant::factory()->create();
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $merchant->id, 'role' => $role]));

        return $merchant;
    }

    /**
     * @return array<string, array{string, string, string, array<string, mixed>, list<string>}>
     */
    public static function writes(): array
    {
        return [
            'API keys' => ['post', '/api/v1/api-keys', 'developers.manage', ['label' => 'Server', 'env' => 'test'], ['admin', 'developer']],
            'webhook endpoints' => ['post', '/api/v1/webhook-endpoints', 'developers.manage', ['url' => 'https://duka.co.ke/hooks'], ['admin', 'developer']],
            'business settings' => ['patch', '/api/v1/settings', 'settings.update', ['trading_name' => 'Duka Fresh'], ['admin']],
            'payment links' => ['post', '/api/v1/payment-links', 'commerce.manage', ['title' => 'Deposit', 'amount' => 100_000], ['admin', 'operations']],
            'disputes' => ['post', '/api/v1/disputes', 'disputes.manage', ['payment' => 'ORDER-1', 'customer' => 'a@b.co', 'amount' => 1000, 'reason' => 'Not received'], ['admin', 'operations', 'support']],
        ];
    }

    /**
     * @param  array<string, mixed>  $body
     * @param  list<string>  $allowed
     */
    #[DataProvider('writes')]
    public function test_each_role_may_only_do_what_its_role_allows(string $method, string $uri, string $ability, array $body, array $allowed): void
    {
        foreach (['admin', 'operations', 'support', 'developer', 'viewer'] as $role) {
            $this->actingAsRole($role);

            $response = $this->json($method, $uri, $body);

            if (in_array($role, $allowed, true)) {
                $this->assertNotSame(403, $response->status(), "{$role} should be allowed {$ability}");
            } else {
                $response->assertForbidden()->assertJsonPath('message', 'Your role doesn\'t allow this. Ask an admin on your team.');
            }
        }
    }

    public function test_every_role_can_read(): void
    {
        foreach (['admin', 'operations', 'support', 'developer', 'viewer'] as $role) {
            $this->actingAsRole($role);

            $this->getJson('/api/v1/payments')->assertOk();
            $this->getJson('/api/v1/api-keys')->assertOk();
        }
    }

    public function test_a_secret_key_acts_for_the_whole_business(): void
    {
        $merchant = Merchant::factory()->create();
        $secret = 'sk_test_'.str()->random(24);
        ApiKey::create([
            'merchant_id' => $merchant->id, 'label' => 'Server', 'prefix' => substr($secret, 0, 12).'…',
            'key_hash' => bcrypt($secret), 'lookup_hash' => ApiKey::lookupHash($secret), 'env' => 'test', 'status' => 'active',
        ]);

        $this->postJson('/api/v1/payment-links', ['title' => 'Deposit', 'amount' => 100_000], ['Authorization' => "Bearer {$secret}"])
            ->assertCreated();
    }

    public function test_publishable_keys_cannot_call_the_server_api(): void
    {
        $this->getJson('/api/v1/payments', ['Authorization' => 'Bearer pk_live_abcdefghijklmnop'])
            ->assertUnauthorized()
            ->assertJsonPath('message', 'Publishable keys (pk_) can\'t call the server API. Use your secret key (sk_) from your server.');
    }
}
