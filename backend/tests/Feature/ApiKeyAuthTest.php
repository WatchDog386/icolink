<?php

namespace Tests\Feature;

use App\Models\ApiKey;
use App\Models\Merchant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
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
}
