<?php

namespace Tests\Feature;

use App\Models\FxRate;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Cached reads serve the same figures until something they depend on changes
 * through the models; a row written behind the models' backs (a raw insert)
 * shows only once the cache is flushed or expires, which is how these tests
 * tell a cached answer from a fresh one.
 */
class CachingTest extends TestCase
{
    use RefreshDatabase;

    private function merchantUser(Merchant $merchant): User
    {
        return User::factory()->create(['merchant_id' => $merchant->id, 'role' => 'admin']);
    }

    private function successfulPayment(Merchant $merchant, int $amount): Payment
    {
        return Payment::factory()->create([
            'merchant_id' => $merchant->id,
            'status' => 'success',
            'amount' => $amount,
            'fee_amount' => 0,
            'net_amount' => $amount,
            'currency' => 'KES',
            'created_at' => now()->subHour(),
        ]);
    }

    /** A payment written without model events, so no cache is flushed. */
    private function rawPayment(Merchant $merchant, int $amount): void
    {
        DB::table('payments')->insert([
            'merchant_id' => $merchant->id,
            'livemode' => true,
            'reference' => 'RAW-'.str()->random(6),
            'amount' => $amount,
            'fee_amount' => 0,
            'net_amount' => $amount,
            'currency' => 'KES',
            'provider' => 'mpesa',
            'status' => 'success',
            'created_at' => now()->subHour(),
            'updated_at' => now()->subHour(),
        ]);
    }

    public function test_dashboard_home_is_served_from_cache_until_money_moves(): void
    {
        $merchant = Merchant::factory()->create();
        Sanctum::actingAs($this->merchantUser($merchant));
        $this->successfulPayment($merchant, 100_000);

        $this->getJson('/api/v1/dashboard')->assertOk()->assertJsonPath('gross', 100_000);

        $this->rawPayment($merchant, 50_000);
        $this->getJson('/api/v1/dashboard')->assertJsonPath('gross', 100_000);

        // A payment saved through the model flushes the merchant's cache.
        $this->successfulPayment($merchant, 25_000);
        $this->getJson('/api/v1/dashboard')
            ->assertJsonPath('gross', 175_000)
            ->assertJsonPath('transactions', 3)
            ->assertJsonPath('success_rate', 100);
    }

    public function test_the_cache_backstop_expires_on_its_own(): void
    {
        $merchant = Merchant::factory()->create();
        Sanctum::actingAs($this->merchantUser($merchant));
        $this->successfulPayment($merchant, 100_000);
        $this->getJson('/api/v1/dashboard')->assertJsonPath('gross', 100_000);

        $this->rawPayment($merchant, 50_000);
        $this->travel(2)->minutes();

        $this->getJson('/api/v1/dashboard')->assertJsonPath('gross', 150_000);
    }

    public function test_each_merchant_sees_only_its_own_cached_figures(): void
    {
        $duka = Merchant::factory()->create();
        $nuru = Merchant::factory()->create();
        $this->successfulPayment($duka, 100_000);
        $this->successfulPayment($nuru, 7_000);

        Sanctum::actingAs($this->merchantUser($duka));
        $this->getJson('/api/v1/dashboard')->assertJsonPath('gross', 100_000);

        Sanctum::actingAs($this->merchantUser($nuru));
        $this->getJson('/api/v1/dashboard')->assertJsonPath('gross', 7_000);

        // Nuru's new payment leaves Duka's cache alone, and vice versa.
        $this->successfulPayment($nuru, 3_000);
        $this->getJson('/api/v1/dashboard')->assertJsonPath('gross', 10_000);
    }

    public function test_insights_are_cached_per_window_and_flushed_by_changes(): void
    {
        $merchant = Merchant::factory()->create();
        Sanctum::actingAs($this->merchantUser($merchant));
        $payment = $this->successfulPayment($merchant, 100_000);

        $this->getJson('/api/v1/insights?days=30')->assertOk()->assertJsonPath('revenue', 100_000);

        $this->rawPayment($merchant, 50_000);
        $this->getJson('/api/v1/insights?days=30')->assertJsonPath('revenue', 100_000);
        // A different window is its own entry, computed now.
        $this->getJson('/api/v1/insights?days=7')->assertJsonPath('revenue', 150_000);

        $payment->update(['status' => 'failed']);
        $this->getJson('/api/v1/insights?days=30')
            ->assertJsonPath('revenue', 50_000)
            ->assertJsonPath('failed', 1);
    }

    public function test_the_fx_board_is_cached_and_cleared_when_a_rate_changes(): void
    {
        Sanctum::actingAs($this->merchantUser(Merchant::factory()->create()));
        $rate = FxRate::factory()->create(['pair' => 'USD/KES', 'from' => 'USD', 'rate' => 129.5]);

        $this->getJson('/api/v1/fx-rates')->assertOk()->assertJsonPath('data.0.pair', 'USD/KES');
        $first = $this->getJson('/api/v1/fx-rates')->json('data.0');

        DB::table('fx_rates')->where('id', $rate->id)->update(['rate' => 131]);
        $this->assertSame($first, $this->getJson('/api/v1/fx-rates')->json('data.0'));

        $rate->update(['rate' => 132.25]);
        $this->assertNotSame($first, $this->getJson('/api/v1/fx-rates')->json('data.0'));
    }

    public function test_the_operator_overview_is_cached_briefly(): void
    {
        $merchant = Merchant::factory()->create();
        $this->successfulPayment($merchant, 100_000);
        Sanctum::actingAs(User::factory()->create(['is_platform_admin' => true]));

        $this->getJson('/api/v1/admin/overview')->assertOk()->assertJsonPath('volume', 100_000);

        $this->rawPayment($merchant, 50_000);
        $this->getJson('/api/v1/admin/overview')->assertJsonPath('volume', 100_000);

        // Past the stale window it is recomputed before answering.
        $this->travel(6)->minutes();
        $this->getJson('/api/v1/admin/overview')->assertJsonPath('volume', 150_000);
    }

    public function test_dashboard_sign_ins_record_last_use_at_most_once_a_minute(): void
    {
        $user = $this->merchantUser(Merchant::factory()->create());
        $token = $user->createToken('dashboard');

        $this->withToken($token->plainTextToken)->getJson('/api/v1/auth/me')->assertOk();
        $first = $token->accessToken->fresh()->last_used_at;
        $this->assertNotNull($first);

        $this->travel(30)->seconds();
        auth()->forgetGuards();
        $this->withToken($token->plainTextToken)->getJson('/api/v1/auth/me')->assertOk();
        $this->assertEquals($first, $token->accessToken->fresh()->last_used_at);

        $this->travel(2)->minutes();
        auth()->forgetGuards();
        $this->withToken($token->plainTextToken)->getJson('/api/v1/auth/me')->assertOk();
        $this->assertTrue($token->accessToken->fresh()->last_used_at->gt($first));
    }
}
