<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\Payout;
use App\Models\TransferRecipient;
use App\Models\User;
use App\Services\LedgerService;
use App\Services\TransferService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Transfers take money from the balance at once, can never overdraw it,
 * are sent exactly once, and return the money if they fail.
 */
class TransferTest extends TestCase
{
    use RefreshDatabase;

    private Merchant $merchant;

    protected function setUp(): void
    {
        parent::setUp();

        $this->merchant = Merchant::factory()->create();
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $this->merchant->id, 'role' => 'operations']));
    }

    private function fund(int $amount, bool $livemode = true): void
    {
        app(LedgerService::class)->post($this->merchant, null, [
            ['account' => 'mpesa_suspense', 'debit' => $amount],
            ['account' => 'merchant_balance', 'credit' => $amount],
        ], livemode: $livemode);
    }

    private function balance(bool $livemode = true): int
    {
        return app(LedgerService::class)->balance($this->merchant, 'merchant_balance', livemode: $livemode);
    }

    private function recipient(string $type = 'bank'): string
    {
        return $this->postJson('/api/v1/transfer-recipients', [
            'name' => 'Kiambu Fresh Farms',
            'type' => $type,
            'account' => $type === 'bank' ? '0170299004411' : '254722000411',
            'bank' => $type === 'bank' ? 'Equity Bank Kenya' : null,
        ])->assertCreated()->json('data.id');
    }

    private function configureB2c(): void
    {
        config([
            'services.daraja.env' => 'production',
            'services.daraja.consumer_key' => 'key',
            'services.daraja.consumer_secret' => 'secret',
            'services.daraja.b2c_shortcode' => '600000',
            'services.daraja.b2c_initiator' => 'icolink_api',
            'services.daraja.b2c_security_credential' => 'encrypted-credential',
            'services.daraja.callback_token' => 'cb-secret',
        ]);
    }

    public function test_recipients_are_kept_for_the_whole_team(): void
    {
        $id = $this->recipient('mpesa');

        $this->getJson('/api/v1/transfer-recipients')
            ->assertOk()
            ->assertJsonPath('data.0.id', $id)
            ->assertJsonPath('data.0.account', '254722000411');

        $this->postJson('/api/v1/transfer-recipients', ['name' => 'X', 'type' => 'mpesa', 'account' => '0722000411'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['account' => 'Enter the phone number as 2547XXXXXXXX.']);

        $this->deleteJson("/api/v1/transfer-recipients/{$id}")->assertOk();
        $this->getJson('/api/v1/transfer-recipients')->assertJsonCount(0, 'data');
    }

    public function test_a_transfer_cannot_exceed_the_balance(): void
    {
        $this->fund(100_000);
        $recipient = $this->recipient();

        $this->postJson('/api/v1/payouts', ['recipient' => $recipient, 'amount' => 100_100])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['amount' => 'Your live balance is KES 1,000.00, so you can send up to that.']);

        $this->postJson('/api/v1/payouts', ['recipient' => $recipient, 'amount' => 60_000])->assertCreated();
        // The first transfer's money is already gone from the balance.
        $this->postJson('/api/v1/payouts', ['recipient' => $recipient, 'amount' => 60_000])->assertUnprocessable();
        $this->assertSame(40_000, $this->balance());
    }

    public function test_a_live_bank_transfer_waits_for_an_operator_who_confirms_it(): void
    {
        $this->fund(500_000);
        $id = $this->postJson('/api/v1/payouts', ['recipient' => $this->recipient(), 'amount' => 200_000, 'reason' => 'Supplier invoice 118'])
            ->assertCreated()
            ->assertJsonPath('data.status', 'processing')
            ->assertJsonPath('data.awaiting_operator', true)
            ->assertJsonPath('data.recipient.name', 'Kiambu Fresh Farms')
            ->json('data.id');
        $this->assertSame(300_000, $this->balance());

        Sanctum::actingAs(User::factory()->create(['is_platform_admin' => true]));
        $this->getJson('/api/v1/admin/disbursements')
            ->assertJsonPath('data.0.kind', 'transfer')
            ->assertJsonPath('data.0.id', $id)
            ->assertJsonPath('data.0.why', 'send_by_hand');

        $this->postJson("/api/v1/admin/disbursements/transfer/{$id}", ['outcome' => 'success'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('reference');
        $this->postJson("/api/v1/admin/disbursements/transfer/{$id}", ['outcome' => 'success', 'reference' => 'PSL-99812'])
            ->assertOk()
            ->assertJsonPath('status', 'success');
        $this->postJson("/api/v1/admin/disbursements/transfer/{$id}", ['outcome' => 'failed', 'reason' => 'Too late now'])
            ->assertConflict();

        $this->assertSame('PSL-99812', Payout::sole()->provider_reference);
        $this->assertSame(300_000, $this->balance());
        $this->getJson('/api/v1/admin/disbursements')->assertJsonCount(0, 'data');
    }

    public function test_a_failed_transfer_returns_the_money(): void
    {
        $this->fund(500_000);
        $id = $this->postJson('/api/v1/payouts', ['recipient' => $this->recipient(), 'amount' => 200_000])->json('data.id');

        Sanctum::actingAs(User::factory()->create(['is_platform_admin' => true]));
        $this->postJson("/api/v1/admin/disbursements/transfer/{$id}", ['outcome' => 'failed', 'reason' => 'Account closed at the bank'])
            ->assertOk();

        $this->assertSame('failed', Payout::sole()->status);
        $this->assertSame('Account closed at the bank', Payout::sole()->failure_reason);
        $this->assertSame(500_000, $this->balance());
    }

    public function test_an_mpesa_transfer_is_sent_by_b2c_and_finished_by_its_result(): void
    {
        $this->configureB2c();
        Http::fake([
            '*/oauth/v1/generate*' => Http::response(['access_token' => 'tok']),
            '*/mpesa/b2c/*' => Http::response(['ConversationID' => 'AG_2026_1', 'OriginatorConversationID' => 'x', 'ResponseCode' => '0']),
        ]);
        $this->fund(500_000);

        $id = $this->postJson('/api/v1/payouts', ['recipient' => $this->recipient('mpesa'), 'amount' => 150_000])
            ->assertCreated()
            ->assertJsonPath('data.status', 'processing')
            ->assertJsonPath('data.awaiting_operator', false)
            ->json('data.id');

        Http::assertSent(fn (HttpRequest $r): bool => str_contains($r->url(), '/mpesa/b2c/')
            && $r['PartyB'] === '254722000411' && $r['Amount'] === 1500 && $r['OriginatorConversationID'] === $id
            && str_contains($r['ResultURL'], 'token=cb-secret'));

        $this->postJson('/api/v1/callbacks/daraja/b2c/result?token=cb-secret', ['Result' => [
            'ResultCode' => 0, 'ResultDesc' => 'The service request is processed successfully.',
            'OriginatorConversationID' => $id, 'ConversationID' => 'AG_2026_1', 'TransactionID' => 'SJL7K2Q9ZP',
        ]])->assertOk();

        $this->assertSame('success', Payout::sole()->status);
        $this->assertSame('SJL7K2Q9ZP', Payout::sole()->provider_reference);
        $this->assertSame(350_000, $this->balance());
    }

    public function test_a_forged_b2c_result_is_rejected(): void
    {
        $this->configureB2c();
        Http::fake(['*' => Http::response(['access_token' => 'tok', 'ConversationID' => 'AG_1', 'ResponseCode' => '0'])]);
        $this->fund(500_000);
        $id = $this->postJson('/api/v1/payouts', ['recipient' => $this->recipient('mpesa'), 'amount' => 150_000])->json('data.id');

        $this->postJson('/api/v1/callbacks/daraja/b2c/result', ['Result' => [
            'ResultCode' => 1, 'OriginatorConversationID' => $id,
        ]])->assertForbidden();

        $this->assertSame('processing', Payout::sole()->status);
    }

    public function test_a_retried_job_never_sends_the_money_twice(): void
    {
        $this->configureB2c();
        Http::fake(['*' => Http::response(['access_token' => 'tok', 'ConversationID' => 'AG_1', 'ResponseCode' => '0'])]);
        $this->fund(500_000);
        $this->postJson('/api/v1/payouts', ['recipient' => $this->recipient('mpesa'), 'amount' => 150_000])->assertCreated();

        app(TransferService::class)->process(Payout::sole());
        app(TransferService::class)->process(Payout::sole());

        $this->assertCount(1, Http::recorded(fn (HttpRequest $r): bool => str_contains($r->url(), '/mpesa/b2c/')));
    }

    public function test_test_mode_transfers_are_simulated_against_the_test_balance(): void
    {
        $this->fund(90_000, livemode: false);

        $this->postJson('/api/v1/payouts', ['recipient' => $this->recipient('mpesa'), 'amount' => 50_000], ['X-Icolink-Mode' => 'test'])
            ->assertCreated()
            ->assertJsonPath('data.status', 'success')
            ->assertJsonPath('data.livemode', false);

        $this->assertSame(40_000, $this->balance(livemode: false));
        $this->assertSame(0, $this->balance());
    }

    public function test_only_roles_that_send_money_can_make_transfers(): void
    {
        $this->fund(100_000);
        $recipient = $this->recipient();
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $this->merchant->id, 'role' => 'support']));

        $this->postJson('/api/v1/payouts', ['recipient' => $recipient, 'amount' => 10_000])->assertForbidden();
        $this->assertSame(0, TransferRecipient::where('merchant_id', $this->merchant->id)->count() - 1);
    }
}
