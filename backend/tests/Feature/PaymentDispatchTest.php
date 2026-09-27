<?php

namespace Tests\Feature;

use App\Models\JournalLine;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Testing\TestResponse;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Handing a payment to M-Pesa: the Daraja token is reused, and a provider
 * failure is recorded rather than rolled back.
 */
class PaymentDispatchTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Live payments (an approved business in live mode) use production
        // credentials; see MpesaDriver::usesDaraja().
        config([
            'services.daraja.env' => 'production',
            'services.daraja.consumer_key' => 'key',
            'services.daraja.consumer_secret' => 'secret',
            'services.daraja.shortcode' => '174379',
            'services.daraja.passkey' => 'passkey',
            'services.daraja.callback_url' => 'https://api.triopay.test/api/v1/callbacks/daraja',
        ]);

        Sanctum::actingAs(User::factory()->create(['merchant_id' => Merchant::factory()->create()->id]));
    }

    private function pay(string $key): TestResponse
    {
        return $this->postJson('/api/v1/payments', [
            'amount' => 150_000,
            'phone' => '254712000204',
            'payment_method' => 'mpesa',
        ], ['Idempotency-Key' => $key]);
    }

    private function tokenRequests(): int
    {
        return Http::recorded(fn (HttpRequest $request): bool => str_contains($request->url(), '/oauth/v1/generate'))->count();
    }

    public function test_the_payer_is_prompted_and_the_checkout_is_recorded(): void
    {
        Http::fake([
            '*/oauth/v1/generate*' => Http::response(['access_token' => 'tok-1', 'expires_in' => '3599']),
            '*/mpesa/stkpush/*' => Http::response(['CheckoutRequestID' => 'ws_CO_123', 'ResponseCode' => '0']),
        ]);

        $this->pay('ORDER-1')->assertCreated()->assertJsonPath('data.status', 'pending');

        Http::assertSent(fn (HttpRequest $request): bool => str_contains($request->url(), 'stkpush')
            && $request['PhoneNumber'] === '254712000204'
            && $request['Amount'] === 1500);
        $this->assertSame('ws_CO_123', Payment::sole()->provider_reference);
    }

    public function test_one_daraja_token_serves_many_payments(): void
    {
        Http::fake([
            '*/oauth/v1/generate*' => Http::response(['access_token' => 'tok-1']),
            '*/mpesa/stkpush/*' => Http::response(['CheckoutRequestID' => 'ws_CO_1']),
        ]);

        $this->pay('ORDER-1')->assertCreated();
        $this->pay('ORDER-2')->assertCreated();
        $this->pay('ORDER-3')->assertCreated();

        $this->assertSame(1, $this->tokenRequests());
    }

    public function test_a_rejected_token_is_replaced_on_the_next_payment(): void
    {
        Http::fake([
            '*/oauth/v1/generate*' => Http::response(['access_token' => 'tok-1']),
            '*/mpesa/stkpush/*' => Http::sequence()
                ->push(['errorMessage' => 'Invalid Access Token'], 401)
                ->push(['CheckoutRequestID' => 'ws_CO_2']),
        ]);

        $this->pay('ORDER-1')->assertStatus(502);
        $this->pay('ORDER-2')->assertCreated();

        $this->assertSame(2, $this->tokenRequests());
    }

    public function test_a_provider_failure_is_recorded_not_rolled_back(): void
    {
        Http::fake([
            '*/oauth/v1/generate*' => Http::response(['access_token' => 'tok-1']),
            '*/mpesa/stkpush/*' => Http::response(['errorMessage' => 'Service unavailable'], 503),
        ]);

        $this->pay('ORDER-1')
            ->assertStatus(502)
            ->assertJsonPath('message', 'The payment provider could not be reached. The payment was marked failed; start a new one to try again.');

        $payment = Payment::sole();
        $this->assertSame('failed', $payment->status);
        $this->assertSame('provider_unavailable', $payment->meta['failure']);
        // Opened, then reversed: the failed payment leaves nothing owed.
        $this->assertSame(4, JournalLine::where('payment_id', $payment->id)->count());
        $this->assertSame(0, (int) JournalLine::where('payment_id', $payment->id)->sum('debit')
            - (int) JournalLine::where('payment_id', $payment->id)->sum('credit'));

        // Retrying with the same key replays the recorded outcome, not a second charge.
        $this->pay('ORDER-1')->assertOk()->assertJsonPath('data.status', 'failed');
        $this->assertSame(1, Payment::count());
    }
}
