<?php

namespace Tests\Feature;

use App\Models\JournalLine;
use App\Models\Merchant;
use App\Models\Payment;
use App\Services\LedgerService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * The M-Pesa callback credits merchants' balances, so it must only believe
 * Safaricom, only credit the amount asked for, and only credit once.
 */
class CallbackSecurityTest extends TestCase
{
    use RefreshDatabase;

    private Merchant $merchant;

    private Payment $payment;

    protected function setUp(): void
    {
        parent::setUp();

        config(['services.daraja.callback_token' => 'cb-secret-123']);

        $this->merchant = Merchant::factory()->create();
        $this->payment = Payment::factory()->create([
            'merchant_id' => $this->merchant->id,
            'provider' => 'mpesa',
            'provider_reference' => 'ws_CO_123',
            'status' => 'pending',
            'amount' => 150_000,
            'fee_amount' => 3_000,
            'net_amount' => 147_000,
        ]);
        // What initialization posts: the money we expect from M-Pesa.
        app(LedgerService::class)->post($this->merchant, $this->payment, [
            ['account' => 'clearing', 'debit' => 150_000],
            ['account' => 'mpesa_suspense', 'credit' => 150_000],
        ]);
    }

    /** @param  array<string, mixed>  $overrides */
    private function sendCallback(?string $token = 'cb-secret-123', int $resultCode = 0, int $amountShillings = 1500, array $server = []): TestResponse
    {
        $body = ['Body' => ['stkCallback' => [
            'CheckoutRequestID' => 'ws_CO_123',
            'ResultCode' => $resultCode,
            'ResultDesc' => $resultCode === 0 ? 'The service request is processed successfully.' : 'Request cancelled by user',
            'CallbackMetadata' => ['Item' => [
                ['Name' => 'Amount', 'Value' => $amountShillings],
                ['Name' => 'MpesaReceiptNumber', 'Value' => 'SJK4L2M9QX'],
                ['Name' => 'PhoneNumber', 'Value' => 254712000204],
            ]],
        ]]];

        $url = '/api/v1/callbacks/daraja'.($token === null ? '' : '?token='.$token);

        return $this->withServerVariables($server)->postJson($url, $body);
    }

    private function balance(): int
    {
        return app(LedgerService::class)->balance($this->merchant, 'merchant_balance');
    }

    public function test_a_callback_without_our_secret_is_rejected_and_changes_nothing(): void
    {
        $this->sendCallback(token: null)->assertForbidden();
        $this->sendCallback(token: 'guessed')->assertForbidden();

        $this->assertSame('pending', $this->payment->fresh()->status);
        $this->assertSame(0, $this->balance());
    }

    public function test_a_genuine_callback_credits_the_merchant_once(): void
    {
        $this->sendCallback()->assertOk()->assertJsonPath('ResultCode', 0);

        $payment = $this->payment->fresh();
        $this->assertSame('success', $payment->status);
        $this->assertSame('SJK4L2M9QX', $payment->meta['receipt']);
        $this->assertSame(147_000, $this->balance());

        // Safaricom retries callbacks; a repeat must not credit again.
        $lines = JournalLine::count();
        $this->sendCallback()->assertOk();
        $this->sendCallback()->assertOk();
        $this->assertSame(147_000, $this->balance());
        $this->assertSame($lines, JournalLine::count());
    }

    public function test_only_allowed_ips_are_believed_when_configured(): void
    {
        config(['services.daraja.allowed_ips' => '196.201.214.200, 196.201.214.206']);

        $this->sendCallback(server: ['REMOTE_ADDR' => '41.90.1.1'])->assertForbidden();
        $this->assertSame('pending', $this->payment->fresh()->status);

        $this->sendCallback(server: ['REMOTE_ADDR' => '196.201.214.206'])->assertOk();
        $this->assertSame('success', $this->payment->fresh()->status);
    }

    public function test_a_different_amount_is_held_for_review_not_credited(): void
    {
        $this->sendCallback(amountShillings: 15)->assertOk();

        $payment = $this->payment->fresh();
        $this->assertSame('review', $payment->status);
        $this->assertSame(1_500, $payment->meta['paid_amount']);
        $this->assertSame(0, $this->balance());
    }

    public function test_a_declined_payment_is_failed_and_its_expectation_reversed(): void
    {
        $this->sendCallback(resultCode: 1032)->assertOk();

        $this->assertSame('failed', $this->payment->fresh()->status);
        $this->assertSame(0, app(LedgerService::class)->balance($this->merchant, 'mpesa_suspense'));
        $this->assertSame(0, app(LedgerService::class)->balance($this->merchant, 'clearing'));
        $this->assertSame(0, $this->balance());
    }

    public function test_production_refuses_callbacks_when_no_secret_or_ips_are_set(): void
    {
        config(['services.daraja.callback_token' => null, 'services.daraja.allowed_ips' => null]);
        $this->app['env'] = 'production';

        $this->sendCallback(token: null)->assertForbidden();
        $this->assertSame('pending', $this->payment->fresh()->status);
    }
}
