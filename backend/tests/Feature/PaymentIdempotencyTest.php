<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PaymentIdempotencyTest extends TestCase
{
    use RefreshDatabase;

    public function test_duplicate_idempotency_key_returns_original_payment(): void
    {
        $merchant = Merchant::factory()->create();
        $user = User::factory()->create(['merchant_id' => $merchant->id]);
        Sanctum::actingAs($user);

        $payload = [
            'amount' => 500000,
            'currency' => 'KES',
            'email' => 'customer@example.com',
            'reference' => 'ORDER-12345',
            'payment_method' => 'mpesa',
        ];

        $first = $this->postJson('/api/v1/payments', $payload, ['Idempotency-Key' => 'ORDER-12345']);
        $first->assertCreated()->assertJsonPath('message', 'Payment initialized.');

        $second = $this->postJson('/api/v1/payments', $payload, ['Idempotency-Key' => 'ORDER-12345']);
        $second->assertOk()->assertJsonPath('message', 'Duplicate key — returning the original payment.');

        $this->assertSame($first->json('data.reference'), $second->json('data.reference'));
        $this->assertEquals(1, Payment::where('merchant_id', $merchant->id)->count());
    }

    public function test_same_key_with_different_payload_is_rejected(): void
    {
        $merchant = Merchant::factory()->create();
        $user = User::factory()->create(['merchant_id' => $merchant->id]);
        Sanctum::actingAs($user);

        $this->postJson('/api/v1/payments', [
            'amount' => 500000,
            'reference' => 'ORDER-12345',
        ], ['Idempotency-Key' => 'ORDER-12345'])->assertCreated();

        $this->postJson('/api/v1/payments', [
            'amount' => 600000,
            'reference' => 'ORDER-12345',
        ], ['Idempotency-Key' => 'ORDER-12345'])->assertStatus(422);
    }

    public function test_missing_idempotency_key_is_rejected(): void
    {
        $merchant = Merchant::factory()->create();
        $user = User::factory()->create(['merchant_id' => $merchant->id]);
        Sanctum::actingAs($user);

        $this->postJson('/api/v1/payments', ['amount' => 500000])->assertStatus(422);
    }
}
