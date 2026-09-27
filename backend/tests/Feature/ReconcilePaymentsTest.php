<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\Payment;
use App\Models\User;
use App\Services\LedgerService;
use App\Services\PaymentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Payments whose callback never arrives are finished by asking M-Pesa, or
 * abandoned after a day; payments held for review are decided by an
 * operator.
 */
class ReconcilePaymentsTest extends TestCase
{
    use RefreshDatabase;

    private Merchant $merchant;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.daraja.env' => 'production',
            'services.daraja.consumer_key' => 'key',
            'services.daraja.consumer_secret' => 'secret',
            'services.daraja.shortcode' => '600000',
            'services.daraja.passkey' => 'passkey',
        ]);
        $this->merchant = Merchant::factory()->create();
    }

    private function pending(string $reference, int $minutesAgo, string $checkout = 'ws_CO_1'): Payment
    {
        $payment = Payment::factory()->create([
            'merchant_id' => $this->merchant->id,
            'provider' => 'mpesa',
            'provider_reference' => $checkout,
            'status' => 'pending',
            'reference' => $reference,
            'amount' => 10_000,
            'fee_amount' => 0,
            'net_amount' => 10_000,
            'created_at' => now()->subMinutes($minutesAgo),
            // The command times its query from the latest prompt.
            'updated_at' => now()->subMinutes($minutesAgo),
        ]);
        app(LedgerService::class)->post($this->merchant, $payment, [
            ['account' => 'clearing', 'debit' => 10_000],
            ['account' => 'mpesa_suspense', 'credit' => 10_000],
        ]);

        return $payment;
    }

    public function test_a_silent_checkout_is_finished_with_mpesas_answer(): void
    {
        Http::fake([
            '*/oauth/v1/generate*' => Http::response(['access_token' => 'tok']),
            '*/stkpushquery/*' => Http::response(['ResultCode' => '0', 'ResultDesc' => 'The service request is processed successfully.']),
        ]);
        $payment = $this->pending('ORDER-1', 10);

        $this->artisan('triopay:reconcile-payments')->assertSuccessful();

        $this->assertSame('success', $payment->fresh()->status);
        $this->assertTrue($payment->fresh()->meta['reconciled']);
        $this->assertSame(10_000, app(LedgerService::class)->balance($this->merchant, 'merchant_balance'));
    }

    public function test_a_checkout_still_in_progress_is_left_alone(): void
    {
        Http::fake([
            '*/oauth/v1/generate*' => Http::response(['access_token' => 'tok']),
            '*/stkpushquery/*' => Http::response(['errorCode' => '500.001.1001', 'errorMessage' => 'The transaction is being processed'], 500),
        ]);
        $payment = $this->pending('ORDER-1', 10);

        $this->artisan('triopay:reconcile-payments')->assertSuccessful();

        $this->assertSame('pending', $payment->fresh()->status);
    }

    public function test_simulated_and_brand_new_checkouts_are_not_asked_about(): void
    {
        Http::fake();
        $this->pending('ORDER-1', 10, 'sim_abc');
        $this->pending('ORDER-2', 1, 'ws_CO_2');

        $this->artisan('triopay:reconcile-payments')->assertSuccessful();

        Http::assertNothingSent();
    }

    public function test_a_checkout_nobody_paid_in_a_day_is_abandoned(): void
    {
        Http::fake();
        $payment = $this->pending('ORDER-1', 60 * 25);

        $this->artisan('triopay:reconcile-payments')->assertSuccessful();

        $this->assertSame('abandoned', $payment->fresh()->status);
        $this->assertSame(0, app(LedgerService::class)->balance($this->merchant, 'mpesa_suspense'));
    }

    public function test_an_operator_decides_a_payment_held_for_review(): void
    {
        $credit = $this->pending('ORDER-1', 10);
        $reject = $this->pending('ORDER-2', 10, 'ws_CO_2');
        app(PaymentService::class)->resolve($credit, 'review', ['review_reason' => 'M-Pesa reported 9000, expected 10000']);
        app(PaymentService::class)->resolve($reject, 'review', ['review_reason' => 'M-Pesa reported 500, expected 10000']);
        Sanctum::actingAs(User::factory()->create(['is_platform_admin' => true]));

        $this->getJson('/api/v1/admin/disbursements')->assertJsonCount(2, 'reviews');

        $this->postJson('/api/v1/admin/payments/ORDER-1/review', ['decision' => 'credit', 'note' => 'Customer topped up the difference'])
            ->assertOk()->assertJsonPath('status', 'success');
        $this->postJson('/api/v1/admin/payments/ORDER-2/review', ['decision' => 'reject', 'note' => 'Returned KES 5 to the customer'])
            ->assertOk()->assertJsonPath('status', 'failed');
        $this->postJson('/api/v1/admin/payments/ORDER-2/review', ['decision' => 'credit', 'note' => 'Changed my mind'])
            ->assertNotFound();

        $this->assertSame(10_000, app(LedgerService::class)->balance($this->merchant, 'merchant_balance'));
    }
}
