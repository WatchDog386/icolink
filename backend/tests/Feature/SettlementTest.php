<?php

namespace Tests\Feature;

use App\Models\ComplianceProfile;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\PayoutAccount;
use App\Models\Settlement;
use App\Models\User;
use App\Services\LedgerService;
use App\Services\SettlementService;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Settlements pay a business yesterday's collections (T+1), on its
 * schedule, to its primary payout account, never more than the balance
 * still holds, and never the same payment twice.
 */
class SettlementTest extends TestCase
{
    use RefreshDatabase;

    private Merchant $merchant;

    /** Tuesday 6 October 2026, 06:00 in Nairobi. */
    private const RUN_AT = '2026-10-06 06:00';

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo(CarbonImmutable::parse(self::RUN_AT, 'Africa/Nairobi'));
        $this->merchant = Merchant::factory()->create();
        PayoutAccount::factory()->create([
            'merchant_id' => $this->merchant->id,
            'kind' => 'bank',
            'provider' => 'Equity Bank Kenya',
            'account_number' => '0170298845123',
            'is_primary' => true,
        ]);
    }

    private function paid(int $net, string $paidAt, bool $livemode = true): Payment
    {
        $payment = Payment::factory()->create([
            'merchant_id' => $this->merchant->id,
            'livemode' => $livemode,
            'status' => 'success',
            'amount' => $net + 1_000,
            'fee_amount' => 1_000,
            'net_amount' => $net,
            'paid_at' => CarbonImmutable::parse($paidAt, 'Africa/Nairobi'),
        ]);
        app(LedgerService::class)->post($this->merchant, $payment, [
            ['account' => 'mpesa_suspense', 'debit' => $net + 1_000],
            ['account' => 'merchant_balance', 'credit' => $net],
            ['account' => 'revenue_fees', 'credit' => 1_000],
        ]);

        return $payment;
    }

    private function balance(): int
    {
        return app(LedgerService::class)->balance($this->merchant, 'merchant_balance');
    }

    public function test_yesterdays_collections_are_settled_and_todays_wait(): void
    {
        $yesterday = $this->paid(50_000, '2026-10-05 14:00');
        $today = $this->paid(20_000, '2026-10-06 01:00');

        $this->artisan('triopay:settle')->assertSuccessful();

        $settlement = Settlement::sole();
        $this->assertSame('2026-10-05', $settlement->period->toDateString());
        $this->assertSame(51_000, $settlement->gross);
        $this->assertSame(50_000, $settlement->net);
        $this->assertSame(0, $settlement->deductions);
        $this->assertSame('processing', $settlement->status);
        $this->assertTrue($settlement->awaiting_operator);
        $this->assertSame($settlement->id, $yesterday->fresh()->settlement_id);
        $this->assertNull($today->fresh()->settlement_id);
        $this->assertSame(20_000, $this->balance());

        // Running again settles nothing twice.
        $this->artisan('triopay:settle')->assertSuccessful();
        $this->assertSame(1, Settlement::count());
    }

    public function test_money_already_sent_out_is_deducted(): void
    {
        $this->paid(50_000, '2026-10-05 14:00');
        // A transfer already took 30,000 of it.
        app(LedgerService::class)->post($this->merchant, null, [
            ['account' => 'merchant_balance', 'debit' => 30_000],
            ['account' => 'transfers_out', 'credit' => 30_000],
        ], livemode: true);

        $this->artisan('triopay:settle')->assertSuccessful();

        $settlement = Settlement::sole();
        $this->assertSame(20_000, $settlement->net);
        $this->assertSame(30_000, $settlement->deductions);
        $this->assertSame(0, $this->balance());
    }

    public function test_the_operator_confirms_the_payout_and_a_failure_is_settled_again_later(): void
    {
        $payment = $this->paid(50_000, '2026-10-05 14:00');
        $this->artisan('triopay:settle')->assertSuccessful();
        $settlement = Settlement::sole();

        Sanctum::actingAs(User::factory()->create(['is_platform_admin' => true]));
        $this->getJson('/api/v1/admin/disbursements')
            ->assertJsonPath('data.0.kind', 'settlement')
            ->assertJsonPath('data.0.destination', 'Equity Bank Kenya 0170298845123 ('.PayoutAccount::sole()->account_name.')');

        $this->postJson("/api/v1/admin/disbursements/settlement/{$settlement->public_id}", ['outcome' => 'failed', 'reason' => 'Bank rejected the account number'])
            ->assertOk();
        $this->assertSame('failed', $settlement->fresh()->status);
        $this->assertNull($payment->fresh()->settlement_id);
        $this->assertSame(50_000, $this->balance());

        $this->artisan('triopay:settle')->assertSuccessful();
        $second = Settlement::where('status', 'processing')->sole();
        $this->postJson("/api/v1/admin/disbursements/settlement/{$second->public_id}", ['outcome' => 'success', 'reference' => 'EQ-20261006-77'])
            ->assertOk();
        $this->assertSame('settled', $second->fresh()->status);
        $this->assertSame(50_000, app(LedgerService::class)->balance($this->merchant, 'bank_settlements'));
    }

    public function test_test_payments_are_never_settled(): void
    {
        $this->paid(50_000, '2026-10-05 14:00', livemode: false);

        $this->artisan('triopay:settle')->assertSuccessful();

        $this->assertSame(0, Settlement::count());
    }

    public function test_nothing_is_settled_without_a_payout_account(): void
    {
        PayoutAccount::query()->delete();
        $this->paid(50_000, '2026-10-05 14:00');

        $this->artisan('triopay:settle')->assertSuccessful();

        $this->assertSame(0, Settlement::count());
    }

    public function test_weekly_businesses_are_settled_on_mondays_only(): void
    {
        $this->merchant->update(['settings' => ['payouts' => ['schedule' => 'weekly']]]);
        $this->paid(50_000, '2026-10-05 14:00');

        $this->artisan('triopay:settle')->assertSuccessful();
        $this->assertSame(0, Settlement::count());

        $this->artisan('triopay:settle', ['--at' => '2026-10-12 06:00'])->assertSuccessful();
        $this->assertSame(1, Settlement::count());
    }

    public function test_monthly_businesses_are_settled_on_the_first_business_day(): void
    {
        $this->merchant->update(['settings' => ['payouts' => ['schedule' => 'monthly']]]);
        $this->paid(50_000, '2026-10-30 14:00');

        // 1 November 2026 is a Sunday, so the month's payout waits for Monday the 2nd.
        $this->artisan('triopay:settle', ['--at' => '2026-11-01 06:00'])->assertSuccessful();
        $this->assertSame(0, Settlement::count());
        $this->artisan('triopay:settle', ['--at' => '2026-11-02 06:00'])->assertSuccessful();
        $this->assertSame(1, Settlement::count());
        $this->artisan('triopay:settle', ['--at' => '2026-11-03 06:00'])->assertSuccessful();
        $this->assertSame(1, Settlement::count());
    }

    public function test_manual_businesses_keep_their_balance_until_they_withdraw(): void
    {
        $this->merchant->update(['settings' => ['payouts' => ['schedule' => 'manual']]]);
        $this->paid(50_000, '2026-10-05 14:00');

        $this->artisan('triopay:settle', ['--at' => '2026-10-12 06:00'])->assertSuccessful();
        $this->artisan('triopay:settle', ['--at' => '2026-11-02 06:00'])->assertSuccessful();

        $this->assertSame(0, Settlement::count());
        $this->assertSame(50_000, $this->balance());
    }

    public function test_daily_settlement_skips_weekends(): void
    {
        $this->paid(50_000, '2026-10-09 14:00');

        $this->artisan('triopay:settle', ['--at' => '2026-10-10 06:00'])->assertSuccessful();
        $this->assertSame(0, Settlement::count());

        $this->artisan('triopay:settle', ['--at' => '2026-10-12 06:00'])->assertSuccessful();
        $this->assertSame(1, Settlement::count());
    }

    public function test_approval_sets_up_the_payout_account_from_the_application(): void
    {
        $merchant = Merchant::factory()->create(['status' => 'pending']);
        ComplianceProfile::factory()->create([
            'merchant_id' => $merchant->id,
            'status' => 'in_review',
            'settlement_method' => 'bank',
            'bank_name' => 'kcb',
            'account_name' => 'Nuru Health Ltd',
            'account_number' => '1234567890',
            'branch_code' => 'Moi Avenue',
        ]);
        Sanctum::actingAs(User::factory()->create(['is_platform_admin' => true]));

        $this->patchJson("/api/v1/admin/merchants/{$merchant->public_id}/status", ['status' => 'active'])->assertOk();

        $account = PayoutAccount::where('merchant_id', $merchant->id)->sole();
        $this->assertSame('KCB Bank Kenya', $account->provider);
        $this->assertSame('1234567890', $account->account_number);
        $this->assertTrue($account->is_primary);
    }

    public function test_a_business_can_withdraw_its_balance_now(): void
    {
        $this->paid(80_000, '2026-10-06 01:00');
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $this->merchant->id, 'role' => 'admin']));

        $this->postJson('/api/v1/withdrawals', ['amount' => 90_000])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['amount' => 'Your balance is KES 800.00, so you can withdraw up to that.']);

        $this->postJson('/api/v1/withdrawals', ['amount' => 50_000])
            ->assertCreated()
            ->assertJsonPath('data.kind', 'withdrawal')
            ->assertJsonPath('data.status', 'processing')
            ->assertJsonPath('data.net', 50_000)
            ->assertJsonPath('data.destination', PayoutAccount::sole()->describe());
        $this->assertSame(30_000, $this->balance());

        // Test mode has no real money to withdraw.
        $this->postJson('/api/v1/withdrawals', ['amount' => 1_000], ['X-TrioPay-Mode' => 'test'])->assertUnprocessable();
    }

    public function test_the_next_settlement_deducts_a_withdrawal(): void
    {
        $this->paid(80_000, '2026-10-05 14:00');
        app(SettlementService::class)->withdraw($this->merchant, 50_000, 'KES');

        $this->artisan('triopay:settle')->assertSuccessful();

        $settlement = Settlement::where('kind', 'settlement')->sole();
        $this->assertSame(30_000, $settlement->net);
        $this->assertSame(50_000, $settlement->deductions);
        $this->assertSame(0, $this->balance());
    }

    public function test_a_withdrawal_needs_a_payout_account(): void
    {
        PayoutAccount::query()->delete();
        $this->paid(80_000, '2026-10-06 01:00');
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $this->merchant->id, 'role' => 'admin']));

        $this->postJson('/api/v1/withdrawals', ['amount' => 10_000])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['amount' => 'Add a payout account before withdrawing.']);
    }

    public function test_a_withdrawal_can_go_to_another_payout_account(): void
    {
        $this->paid(80_000, '2026-10-06 01:00');
        $mpesa = PayoutAccount::factory()->create([
            'merchant_id' => $this->merchant->id,
            'kind' => 'mpesa',
            'provider' => 'M-Pesa',
            'account_number' => '254712345678',
            'is_primary' => false,
        ]);
        $other = PayoutAccount::factory()->create(['merchant_id' => Merchant::factory()->create()->id]);
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $this->merchant->id, 'role' => 'admin']));

        $this->postJson('/api/v1/withdrawals', ['amount' => 10_000, 'payout_account' => $other->public_id])
            ->assertUnprocessable()
            ->assertJsonPath('message', 'Choose one of your payout accounts.');

        $this->postJson('/api/v1/withdrawals', ['amount' => 10_000, 'payout_account' => $mpesa->public_id])
            ->assertCreated()
            ->assertJsonPath('data.destination', $mpesa->describe());
        $this->assertSame($mpesa->id, Settlement::sole()->payout_account_id);
    }
}
