<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\Payment;
use App\Models\User;
use App\Services\LedgerService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class RefundValidationTest extends TestCase
{
    use RefreshDatabase;

    public function test_refund_capped_at_payment_amount(): void
    {
        $merchant = Merchant::factory()->create();
        $user = User::factory()->create(['merchant_id' => $merchant->id]);
        Sanctum::actingAs($user);

        $payment = Payment::factory()->create([
            'merchant_id' => $merchant->id,
            'reference' => 'ORDER-10240',
            'amount' => 250000,
            'status' => 'success',
        ]);
        // The refund is paid from the balance, which this payment funded.
        app(LedgerService::class)->post($merchant, $payment, [
            ['account' => 'mpesa_suspense', 'debit' => 250000],
            ['account' => 'merchant_balance', 'credit' => 250000],
        ]);

        $this->postJson('/api/v1/refunds', [
            'payment' => 'ORDER-10240',
            'amount' => 99999999,
            'type' => 'PARTIAL',
        ])->assertStatus(422);

        $ok = $this->postJson('/api/v1/refunds', [
            'payment' => 'ORDER-10240',
            'amount' => 250000,
            'type' => 'FULL',
        ]);

        $ok->assertCreated()->assertJsonPath('data.status', 'processing');
        $this->assertDatabaseHas('refunds', ['payment_id' => $payment->id]);
    }
}
