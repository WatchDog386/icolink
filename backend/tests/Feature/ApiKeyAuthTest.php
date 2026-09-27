<?php

namespace Tests\Feature;

use App\Models\ApiKey;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiKeyAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_valid_api_key_authenticates_server_calls(): void
    {
        $merchant = Merchant::factory()->create();
        $secret = 'sk_test_'.str()->random(24);
        ApiKey::create([
            'merchant_id' => $merchant->id,
            'label' => 'CI pipeline',
            'prefix' => substr($secret, 0, 12).'…',
            'key_hash' => Hash::make($secret),
            'env' => 'test',
            'status' => 'active',
        ]);

        $response = $this->postJson('/api/v1/payments', [
            'amount' => 500000,
            'reference' => 'ORDER-API-1',
        ], [
            'Authorization' => "Bearer {$secret}",
            'Idempotency-Key' => 'ORDER-API-1',
        ]);

        $response->assertCreated()->assertJsonPath('data.reference', 'ORDER-API-1');
    }

    public function test_unknown_api_key_is_rejected(): void
    {
        $this->postJson('/api/v1/payments', ['amount' => 500000], [
            'Authorization' => 'Bearer pk_test_deadbeefdeadbeefdeadbeef',
            'Idempotency-Key' => 'ORDER-API-2',
        ])->assertUnauthorized();
    }

    public function test_revoked_api_key_is_rejected(): void
    {
        $merchant = Merchant::factory()->create();
        $secret = 'sk_test_'.str()->random(24);
        ApiKey::create([
            'merchant_id' => $merchant->id,
            'label' => 'Old CI',
            'prefix' => substr($secret, 0, 12).'…',
            'key_hash' => Hash::make($secret),
            'env' => 'test',
            'status' => 'revoked',
        ]);

        $this->postJson('/api/v1/payments', ['amount' => 500000], [
            'Authorization' => "Bearer {$secret}",
            'Idempotency-Key' => 'ORDER-API-3',
        ])->assertUnauthorized();
    }

    public function test_a_key_issued_before_lookup_hashes_is_upgraded_on_first_use(): void
    {
        $merchant = Merchant::factory()->create();
        $secret = 'sk_test_'.str()->random(24);
        $key = ApiKey::create([
            'merchant_id' => $merchant->id,
            'label' => 'Legacy',
            'prefix' => substr($secret, 0, 12).'…',
            'key_hash' => Hash::make($secret),
            'env' => 'test',
            'status' => 'active',
        ]);

        $this->getJson('/api/v1/payments', ['Authorization' => "Bearer {$secret}"])->assertOk();

        $this->assertSame(hash('sha256', $secret), $key->fresh()->lookup_hash);
        $this->getJson('/api/v1/payments', ['Authorization' => "Bearer {$secret}"])->assertOk();
    }

    public function test_keys_created_in_the_dashboard_authenticate_by_lookup_hash(): void
    {
        $merchant = Merchant::factory()->create();
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $merchant->id, 'role' => 'admin']));
        $secret = $this->postJson('/api/v1/api-keys', ['label' => 'Checkout server', 'env' => 'live'])
            ->assertCreated()
            ->assertJsonMissingPath('data.key_hash')
            ->assertJsonMissingPath('data.lookup_hash')
            ->json('secret');
        auth()->forgetGuards();

        $this->assertNotNull(ApiKey::sole()->lookup_hash);
        $this->getJson('/api/v1/payments', ['Authorization' => "Bearer {$secret}"])->assertOk();
    }

    public function test_a_rotated_key_stops_working_at_once(): void
    {
        $merchant = Merchant::factory()->create();
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $merchant->id, 'role' => 'admin']));
        $old = $this->postJson('/api/v1/api-keys', ['label' => 'Server', 'env' => 'test'])->json();
        $id = str_replace('key_', '', $old['data']['id']);
        $new = $this->postJson("/api/v1/api-keys/{$id}/rotate")->assertCreated()->json('secret');
        auth()->forgetGuards();

        $this->getJson('/api/v1/payments', ['Authorization' => "Bearer {$old['secret']}"])->assertUnauthorized();
        $this->getJson('/api/v1/payments', ['Authorization' => "Bearer {$new}"])->assertOk();
    }

    public function test_key_use_is_recorded_at_most_once_a_minute(): void
    {
        $merchant = Merchant::factory()->create();
        $secret = 'sk_test_'.str()->random(24);
        $key = ApiKey::create([
            'merchant_id' => $merchant->id,
            'label' => 'Server',
            'prefix' => substr($secret, 0, 12).'…',
            'key_hash' => Hash::make($secret),
            'lookup_hash' => ApiKey::lookupHash($secret),
            'env' => 'test',
            'status' => 'active',
        ]);
        $headers = ['Authorization' => "Bearer {$secret}"];

        $this->getJson('/api/v1/payments', $headers)->assertOk();
        $first = $key->fresh()->last_used_at;

        $this->travel(20)->seconds();
        $this->getJson('/api/v1/payments', $headers)->assertOk();
        $this->assertEquals($first, $key->fresh()->last_used_at);

        $this->travel(2)->minutes();
        $this->getJson('/api/v1/payments', $headers)->assertOk();
        $this->assertTrue($key->fresh()->last_used_at->gt($first));
    }
}
