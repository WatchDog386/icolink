<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\PayoutAccount;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Where settlements are paid: kept by the API, exactly one primary, and
 * only admins may change them.
 */
class PayoutAccountTest extends TestCase
{
    use RefreshDatabase;

    private Merchant $merchant;

    protected function setUp(): void
    {
        parent::setUp();

        $this->merchant = Merchant::factory()->create();
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $this->merchant->id, 'role' => 'admin']));
    }

    /** @return array<string, mixed> */
    private function account(string $number, bool $primary = false): array
    {
        return ['kind' => 'bank', 'provider' => 'Equity Bank Kenya', 'name' => 'Duka Fresh Ltd', 'number' => $number, 'primary' => $primary];
    }

    public function test_the_first_account_is_primary_and_one_stays_primary(): void
    {
        $first = $this->postJson('/api/v1/payout-accounts', $this->account('0170298845123'))
            ->assertCreated()
            ->assertJsonPath('data.primary', true)
            ->json('data.id');
        $second = $this->postJson('/api/v1/payout-accounts', $this->account('0990001234'))
            ->assertCreated()
            ->assertJsonPath('data.primary', false)
            ->json('data.id');

        $this->postJson("/api/v1/payout-accounts/{$second}/primary")->assertOk()->assertJsonPath('data.primary', true);

        $this->assertSame(1, PayoutAccount::where('merchant_id', $this->merchant->id)->where('is_primary', true)->count());
        $this->getJson('/api/v1/payout-accounts')->assertJsonPath('data.0.id', $second);

        // The primary can't be removed while another account could take over.
        $this->deleteJson("/api/v1/payout-accounts/{$second}")
            ->assertUnprocessable()
            ->assertJsonPath('message', 'Make another account primary before removing this one.');
        $this->deleteJson("/api/v1/payout-accounts/{$first}")->assertOk();
    }

    public function test_only_admins_change_payout_accounts(): void
    {
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $this->merchant->id, 'role' => 'operations']));

        $this->postJson('/api/v1/payout-accounts', $this->account('0170298845123'))->assertForbidden();
        $this->getJson('/api/v1/payout-accounts')->assertOk();
    }

    public function test_another_business_cannot_touch_these_accounts(): void
    {
        $id = $this->postJson('/api/v1/payout-accounts', $this->account('0170298845123'))->json('data.id');
        Sanctum::actingAs(User::factory()->create(['merchant_id' => Merchant::factory()->create()->id, 'role' => 'admin']));

        $this->deleteJson("/api/v1/payout-accounts/{$id}")->assertNotFound();
        $this->postJson("/api/v1/payout-accounts/{$id}/primary")->assertNotFound();
    }

    public function test_mpesa_accounts_are_a_phone_paybill_or_till(): void
    {
        $mpesa = fn (string $provider, string $number): array => ['kind' => 'mpesa', 'provider' => $provider, 'name' => 'Duka Fresh Ltd', 'number' => $number];

        $this->postJson('/api/v1/payout-accounts', $mpesa('M-Pesa', '0712345678'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['number' => 'Enter the M-Pesa number as 2547XXXXXXXX.']);
        $this->postJson('/api/v1/payout-accounts', $mpesa('M-Pesa Paybill', '12'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['number' => 'A Paybill or Till number is 5 to 7 digits.']);
        $this->postJson('/api/v1/payout-accounts', $mpesa('Safaricom', '247247'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['provider' => 'Choose M-Pesa, M-Pesa Paybill or M-Pesa Till.']);

        $this->postJson('/api/v1/payout-accounts', $mpesa('M-Pesa', '254712345678'))->assertCreated();
        $this->postJson('/api/v1/payout-accounts', $mpesa('M-Pesa Till', '5123456'))->assertCreated();
    }
}
