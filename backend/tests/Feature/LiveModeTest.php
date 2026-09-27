<?php

namespace Tests\Feature;

use App\Models\ApiKey;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\User;
use App\Services\LedgerService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Testing\TestResponse;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Test mode and live mode are separate worlds: a business must be approved
 * to touch live money, test payments never reach a provider's live system,
 * and neither mode sees the other's payments, balances or figures.
 */
class LiveModeTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, string> */
    private function keyHeaders(Merchant $merchant, string $env): array
    {
        $secret = "sk_{$env}_".str()->random(24);
        ApiKey::create([
            'merchant_id' => $merchant->id,
            'label' => ucfirst($env),
            'prefix' => substr($secret, 0, 12).'…',
            'key_hash' => bcrypt($secret),
            'lookup_hash' => ApiKey::lookupHash($secret),
            'env' => $env,
            'status' => 'active',
        ]);

        return ['Authorization' => "Bearer {$secret}"];
    }

    private function pay(array $headers, string $key): TestResponse
    {
        return $this->postJson('/api/v1/payments', ['amount' => 50_000, 'phone' => '254712000204'], $headers + ['Idempotency-Key' => $key]);
    }

    public function test_a_business_awaiting_approval_can_only_use_test_keys(): void
    {
        $merchant = Merchant::factory()->create(['status' => 'pending']);

        $this->pay($this->keyHeaders($merchant, 'live'), 'A')
            ->assertForbidden()
            ->assertJsonPath('message', 'Your business must be approved before it can move live money. Use your test keys until then.');

        $this->pay($this->keyHeaders($merchant, 'test'), 'B')
            ->assertCreated()
            ->assertJsonPath('data.livemode', false);
    }

    public function test_a_suspended_business_loses_live_mode(): void
    {
        $merchant = Merchant::factory()->create(['status' => 'suspended']);

        $this->pay($this->keyHeaders($merchant, 'live'), 'A')->assertForbidden();
    }

    public function test_the_dashboard_of_an_unapproved_business_is_test_only(): void
    {
        $merchant = Merchant::factory()->create(['status' => 'pending']);
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $merchant->id]));

        $this->pay(['X-TrioPay-Mode' => 'live'], 'A')->assertCreated()->assertJsonPath('data.livemode', false);
    }

    public function test_each_mode_sees_only_its_own_payments(): void
    {
        $merchant = Merchant::factory()->create();
        Payment::factory()->count(2)->create(['merchant_id' => $merchant->id]);
        Payment::factory()->test()->count(3)->create(['merchant_id' => $merchant->id]);
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $merchant->id]));

        $this->getJson('/api/v1/payments')->assertJsonPath('meta.total', 2);
        $this->getJson('/api/v1/payments', ['X-TrioPay-Mode' => 'test'])->assertJsonPath('meta.total', 3);

        $test = Payment::where('livemode', false)->first();
        $this->getJson("/api/v1/payments/{$test->reference}")->assertNotFound();
        $this->getJson("/api/v1/payments/{$test->reference}", ['X-TrioPay-Mode' => 'test'])->assertOk();
    }

    public function test_api_keys_carry_their_own_mode(): void
    {
        $merchant = Merchant::factory()->create();
        Payment::factory()->create(['merchant_id' => $merchant->id]);
        Payment::factory()->test()->count(4)->create(['merchant_id' => $merchant->id]);

        $this->getJson('/api/v1/payments', $this->keyHeaders($merchant, 'live'))->assertJsonPath('meta.total', 1);
        $this->getJson('/api/v1/payments', $this->keyHeaders($merchant, 'test'))->assertJsonPath('meta.total', 4);
    }

    public function test_test_payments_never_reach_safaricoms_live_system(): void
    {
        Http::fake();
        config([
            'services.daraja.env' => 'production',
            'services.daraja.consumer_key' => 'key',
            'services.daraja.consumer_secret' => 'secret',
            'services.daraja.shortcode' => '600000',
            'services.daraja.passkey' => 'passkey',
        ]);
        $merchant = Merchant::factory()->create();

        $this->pay($this->keyHeaders($merchant, 'test'), 'A')->assertCreated();

        Http::assertNothingSent();
        $this->assertStringStartsWith('sim_', Payment::sole()->provider_reference);
    }

    public function test_sandbox_credentials_never_serve_live_payments(): void
    {
        Http::fake();
        config([
            'services.daraja.env' => 'sandbox',
            'services.daraja.consumer_key' => 'key',
            'services.daraja.consumer_secret' => 'secret',
            'services.daraja.shortcode' => '174379',
            'services.daraja.passkey' => 'passkey',
        ]);

        $this->pay($this->keyHeaders(Merchant::factory()->create(), 'live'), 'A')->assertCreated();

        Http::assertNothingSent();
    }

    public function test_a_test_payment_can_be_simulated_and_credits_only_the_test_balance(): void
    {
        $merchant = Merchant::factory()->create();
        $headers = $this->keyHeaders($merchant, 'test');
        $reference = $this->pay($headers, 'A')->json('data.reference');

        $this->postJson("/api/v1/payments/{$reference}/simulate", ['outcome' => 'success'], $headers)
            ->assertOk()
            ->assertJsonPath('data.status', 'success')
            ->assertJsonPath('data.receipt', fn (string $receipt): bool => str_starts_with($receipt, 'TEST'));

        $ledger = app(LedgerService::class);
        $payment = Payment::sole();
        $this->assertSame($payment->net_amount, $ledger->balance($merchant, 'merchant_balance', livemode: false));
        $this->assertSame(0, $ledger->balance($merchant, 'merchant_balance'));

        $this->postJson("/api/v1/payments/{$reference}/simulate", ['outcome' => 'failed'], $headers)
            ->assertConflict();
    }

    public function test_live_payments_cannot_be_simulated(): void
    {
        $merchant = Merchant::factory()->create();
        $headers = $this->keyHeaders($merchant, 'live');
        $reference = $this->pay($headers, 'A')->json('data.reference');

        $this->postJson("/api/v1/payments/{$reference}/simulate", ['outcome' => 'success'], $headers)
            ->assertForbidden();
        $this->assertSame('pending', Payment::sole()->status);
    }

    public function test_dashboard_figures_follow_the_mode(): void
    {
        $merchant = Merchant::factory()->create();
        Payment::factory()->create(['merchant_id' => $merchant->id, 'status' => 'success', 'amount' => 70_000]);
        Payment::factory()->test()->create(['merchant_id' => $merchant->id, 'status' => 'success', 'amount' => 5_000]);
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $merchant->id]));

        $this->getJson('/api/v1/dashboard')->assertJsonPath('gross', 70_000);
        $this->getJson('/api/v1/dashboard', ['X-TrioPay-Mode' => 'test'])->assertJsonPath('gross', 5_000);
    }

    public function test_operators_see_live_money_only(): void
    {
        $merchant = Merchant::factory()->create();
        Payment::factory()->create(['merchant_id' => $merchant->id, 'status' => 'success', 'amount' => 70_000, 'created_at' => now()->subHour()]);
        Payment::factory()->test()->create(['merchant_id' => $merchant->id, 'status' => 'success', 'amount' => 5_000, 'created_at' => now()->subHour()]);
        Sanctum::actingAs(User::factory()->create(['is_platform_admin' => true]));

        $this->getJson('/api/v1/admin/overview')->assertJsonPath('volume', 70_000)->assertJsonPath('transactions', 1);
        $this->getJson('/api/v1/admin/payments')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/admin/payments?mode=test')->assertJsonCount(1, 'data');
    }
}
