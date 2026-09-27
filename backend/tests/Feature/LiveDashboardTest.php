<?php

namespace Tests\Feature;

use App\Models\Dispute;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\Settlement;
use App\Models\Subscription;
use App\Models\User;
use App\Services\LedgerService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LiveDashboardTest extends TestCase
{
    use RefreshDatabase;

    private function owner(): User
    {
        $merchant = Merchant::factory()->create(['status' => 'active']);

        return User::factory()->create([
            'merchant_id' => $merchant->id,
            'role' => 'admin',
        ]);
    }

    private function payment(User $user, array $attributes): Payment
    {
        return Payment::factory()->create(array_merge([
            'merchant_id' => $user->merchant_id,
            'currency' => 'KES',
            'provider' => 'mpesa',
            'created_at' => now()->subDays(2),
        ], $attributes));
    }

    public function test_a_new_account_has_empty_insights(): void
    {
        $user = $this->owner();

        $this->actingAs($user)->getJson('/api/v1/insights')
            ->assertOk()
            ->assertJsonPath('revenue', 0)
            ->assertJsonPath('transactions', 0)
            ->assertJsonPath('success_rate', null)
            ->assertJsonPath('abandonment_rate', null)
            ->assertJsonPath('pending_settlements', null)
            ->assertJsonPath('open_disputes', 0)
            ->assertJsonPath('currencies', ['KES']);
    }

    public function test_insights_count_only_the_window_and_currency(): void
    {
        $user = $this->owner();

        $this->payment($user, ['status' => 'success', 'amount' => 100000]);
        $this->payment($user, ['status' => 'success', 'amount' => 300000, 'provider' => 'card']);
        $this->payment($user, ['status' => 'failed', 'amount' => 50000, 'provider' => 'airtel']);
        $this->payment($user, ['status' => 'pending', 'amount' => 50000]);
        // Outside the window, and in another currency: both ignored.
        $this->payment($user, ['status' => 'success', 'amount' => 900000, 'created_at' => now()->subDays(40)]);
        $this->payment($user, ['status' => 'success', 'amount' => 700000, 'currency' => 'USD']);

        Settlement::factory()->create(['merchant_id' => $user->merchant_id, 'status' => 'pending', 'net' => 120000]);
        Dispute::factory()->create(['merchant_id' => $user->merchant_id, 'status' => 'needs_response']);
        Dispute::factory()->create(['merchant_id' => $user->merchant_id, 'status' => 'won']);

        $response = $this->actingAs($user)->getJson('/api/v1/insights?days=30&currency=KES');

        $response->assertOk()
            ->assertJsonPath('revenue', 400000)
            ->assertJsonPath('transactions', 4)
            ->assertJsonPath('successful', 2)
            ->assertJsonPath('failed', 1)
            ->assertJsonPath('abandoned', 1)
            ->assertJsonPath('average_value', 200000)
            ->assertJsonPath('pending_settlements', 120000)
            ->assertJsonPath('open_disputes', 1)
            ->assertJsonPath('currencies', ['KES', 'USD'])
            ->assertJsonPath('payment_issues.0.provider', 'airtel');

        $this->assertEquals(50, $response->json('success_rate'));
        $this->assertCount(2, $response->json('revenue_series'));
    }

    public function test_insights_never_leak_another_merchants_payments(): void
    {
        $user = $this->owner();
        $other = $this->owner();
        $this->payment($other, ['status' => 'success', 'amount' => 500000]);

        $this->actingAs($user)->getJson('/api/v1/insights')
            ->assertOk()
            ->assertJsonPath('revenue', 0);
    }

    public function test_balance_history_reads_the_ledger_with_running_balance(): void
    {
        $user = $this->owner();
        $ledger = app(LedgerService::class);

        foreach ([100000, 250000] as $net) {
            $payment = $this->payment($user, ['status' => 'success', 'amount' => $net, 'net_amount' => $net]);
            $ledger->post($user->merchant, $payment, [
                ['account' => 'mpesa_suspense', 'debit' => $net],
                ['account' => 'merchant_balance', 'credit' => $net, 'narration' => "Net settlement {$payment->reference}"],
            ]);
        }

        $response = $this->actingAs($user)->getJson('/api/v1/balance/history');

        $response->assertOk()
            ->assertJsonPath('balance', 350000)
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('data.0.type', 'credit')
            ->assertJsonPath('data.0.amount', 250000)
            ->assertJsonPath('data.0.balance_after', 350000)
            ->assertJsonPath('data.1.balance_after', 100000);
    }

    public function test_payments_can_be_filtered_by_date(): void
    {
        $user = $this->owner();
        $this->payment($user, ['reference' => 'RECENT-1', 'created_at' => now()->subDays(3)]);
        $this->payment($user, ['reference' => 'OLD-1', 'created_at' => now()->subDays(60)]);

        $from = now()->subDays(30)->toDateString();

        $this->actingAs($user)->getJson("/api/v1/payments?from={$from}")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.reference', 'RECENT-1');
    }

    public function test_team_lists_only_this_business_members(): void
    {
        $owner = $this->owner();
        User::factory()->create(['merchant_id' => $owner->merchant_id, 'role' => 'developer', 'email' => 'dev@example.co.ke']);
        $this->owner(); // someone else's business

        $this->actingAs($owner)->getJson('/api/v1/team')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.you', true)
            ->assertJsonPath('data.1.email', 'dev@example.co.ke')
            ->assertJsonPath('data.1.you', false);
    }

    public function test_a_merchant_can_accept_or_decline_a_dispute_once(): void
    {
        $user = $this->owner();
        $accepted = Dispute::factory()->create(['merchant_id' => $user->merchant_id, 'status' => 'needs_response']);
        $declined = Dispute::factory()->create(['merchant_id' => $user->merchant_id, 'status' => 'needs_response']);

        $this->actingAs($user)->postJson("/api/v1/disputes/{$accepted->public_id}/respond", ['action' => 'accept'])
            ->assertOk()
            ->assertJsonPath('data.status', 'lost');

        $this->actingAs($user)->postJson("/api/v1/disputes/{$declined->public_id}/respond", ['action' => 'decline'])
            ->assertStatus(422);

        $this->actingAs($user)->postJson("/api/v1/disputes/{$declined->public_id}/respond", [
            'action' => 'decline',
            'evidence' => 'Delivered on 12 Sep; the signed delivery note is attached.',
        ])->assertOk()->assertJsonPath('data.status', 'under_review');

        $this->actingAs($user)->postJson("/api/v1/disputes/{$accepted->public_id}/respond", ['action' => 'decline', 'evidence' => 'Changed my mind about it.'])
            ->assertStatus(409);
    }

    public function test_a_merchant_cannot_answer_another_merchants_dispute(): void
    {
        $user = $this->owner();
        $theirs = Dispute::factory()->create(['merchant_id' => $this->owner()->merchant_id, 'status' => 'needs_response']);

        $this->actingAs($user)->postJson("/api/v1/disputes/{$theirs->public_id}/respond", ['action' => 'accept'])
            ->assertNotFound();
    }

    public function test_a_merchant_can_cancel_a_subscription_once(): void
    {
        $user = $this->owner();
        $subscription = Subscription::factory()->create([
            'merchant_id' => $user->merchant_id,
            'status' => 'active',
        ]);

        $this->actingAs($user)->postJson("/api/v1/subscriptions/{$subscription->public_id}/cancel")
            ->assertOk()
            ->assertJsonPath('data.status', 'cancelled');

        $this->actingAs($user)->postJson("/api/v1/subscriptions/{$subscription->public_id}/cancel")
            ->assertStatus(409);

        $theirs = Subscription::factory()->create([
            'merchant_id' => $this->owner()->merchant_id,
            'status' => 'active',
        ]);
        $this->actingAs($user)->postJson("/api/v1/subscriptions/{$theirs->public_id}/cancel")
            ->assertNotFound();
    }
}
