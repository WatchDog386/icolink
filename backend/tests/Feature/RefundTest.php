<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\Payment;
use App\Models\Refund;
use App\Models\User;
use App\Services\LedgerService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Testing\TestResponse;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Refunds: only for successful payments, never beyond what's left of the
 * payment, only when the balance can pay, and the money comes back to the
 * balance if the refund fails.
 */
class RefundTest extends TestCase
{
    use RefreshDatabase;

    private Merchant $merchant;

    private Payment $payment;

    protected function setUp(): void
    {
        parent::setUp();

        $this->merchant = Merchant::factory()->create();
        $this->payment = $this->paidPayment(100_000);
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $this->merchant->id, 'role' => 'support']));
    }

    private function paidPayment(int $amount, bool $livemode = true, string $provider = 'card'): Payment
    {
        $payment = Payment::factory()->create([
            'merchant_id' => $this->merchant->id,
            'livemode' => $livemode,
            'provider' => $provider,
            'status' => 'success',
            'amount' => $amount,
            'fee_amount' => 0,
            'net_amount' => $amount,
            'meta' => ['phone' => '254712000204'],
        ]);
        app(LedgerService::class)->post($this->merchant, $payment, [
            ['account' => "{$provider}_suspense", 'debit' => $amount],
            ['account' => 'merchant_balance', 'credit' => $amount],
        ]);

        return $payment;
    }

    private function balance(bool $livemode = true): int
    {
        return app(LedgerService::class)->balance($this->merchant, 'merchant_balance', livemode: $livemode);
    }

    private function refund(array $body, array $headers = []): TestResponse
    {
        return $this->postJson('/api/v1/refunds', ['payment' => $this->payment->reference, ...$body], $headers);
    }

    public function test_only_successful_payments_can_be_refunded(): void
    {
        $this->payment->update(['status' => 'failed']);

        $this->refund(['type' => 'full'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['payment' => 'Only successful payments can be refunded.']);
    }

    public function test_partial_refunds_can_never_add_up_to_more_than_the_payment(): void
    {
        $this->refund(['type' => 'partial', 'amount' => 30_000])->assertCreated()->assertJsonPath('data.type', 'PARTIAL');
        $this->refund(['type' => 'partial', 'amount' => 80_000])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['amount' => 'Only KES 700.00 of this payment can still be refunded.']);

        // "Full" refunds whatever is left.
        $this->refund(['type' => 'full'])->assertCreated()->assertJsonPath('data.amount', 70_000);
        $this->refund(['type' => 'full'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['amount' => 'This payment has already been refunded in full.']);

        $this->assertSame(0, $this->balance());
    }

    public function test_the_balance_must_cover_the_refund(): void
    {
        // Something else already spent the balance.
        app(LedgerService::class)->post($this->merchant, null, [
            ['account' => 'merchant_balance', 'debit' => 90_000],
            ['account' => 'transfers_out', 'credit' => 90_000],
        ], livemode: true);

        $this->refund(['type' => 'full'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['amount' => "Your balance (KES 100.00) can't cover this refund yet."]);
    }

    public function test_a_card_refund_waits_for_an_operator_and_a_failure_returns_the_money(): void
    {
        $id = $this->refund(['type' => 'full', 'reason' => 'Out of stock'])
            ->assertCreated()
            ->assertJsonPath('data.status', 'processing')
            ->assertJsonPath('data.awaiting_operator', true)
            ->json('data.id');
        $this->assertSame(0, $this->balance());

        Sanctum::actingAs(User::factory()->create(['is_platform_admin' => true]));
        $this->getJson('/api/v1/admin/disbursements')->assertJsonPath('data.0.kind', 'refund');
        $this->postJson("/api/v1/admin/disbursements/refund/{$id}", ['outcome' => 'failed', 'reason' => 'Card issuer rejected it'])
            ->assertOk();

        $this->assertSame('failed', Refund::sole()->status);
        $this->assertSame(100_000, $this->balance());
    }

    public function test_an_mpesa_refund_goes_back_to_the_number_that_paid(): void
    {
        config([
            'services.daraja.env' => 'production',
            'services.daraja.consumer_key' => 'key',
            'services.daraja.consumer_secret' => 'secret',
            'services.daraja.b2c_shortcode' => '600000',
            'services.daraja.b2c_initiator' => 'triopay_api',
            'services.daraja.b2c_security_credential' => 'cred',
        ]);
        Http::fake(['*' => Http::response(['access_token' => 'tok', 'ConversationID' => 'AG_9', 'ResponseCode' => '0'])]);
        $this->payment = $this->paidPayment(50_000, provider: 'mpesa');

        $id = $this->refund(['type' => 'full'])->assertCreated()->json('data.id');

        Http::assertSent(fn (HttpRequest $r): bool => str_contains($r->url(), '/mpesa/b2c/') && $r['PartyB'] === '254712000204' && $r['Amount'] === 500);

        $this->postJson('/api/v1/callbacks/daraja/b2c/result', ['Result' => [
            'ResultCode' => 0, 'OriginatorConversationID' => $id, 'ConversationID' => 'AG_9', 'TransactionID' => 'SJM1',
        ]])->assertOk();

        $refund = Refund::where('public_id', $id)->sole();
        $this->assertSame('success', $refund->status);
        $this->assertNotNull($refund->completed_at);
    }

    public function test_test_mode_refunds_complete_at_once_against_the_test_balance(): void
    {
        $this->payment = $this->paidPayment(40_000, livemode: false);

        $this->refund(['type' => 'full'], ['X-TrioPay-Mode' => 'test'])
            ->assertCreated()
            ->assertJsonPath('data.status', 'success')
            ->assertJsonPath('data.livemode', false);

        $this->assertSame(0, $this->balance(livemode: false));
        $this->assertSame(100_000, $this->balance());
    }

    public function test_a_viewer_cannot_refund(): void
    {
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $this->merchant->id, 'role' => 'viewer']));

        $this->refund(['type' => 'full'])->assertForbidden();
    }
}
