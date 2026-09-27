<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * The Settings pages' preferences live on the business, so the whole team
 * sees the same values and scheduled jobs (settlements) can read them.
 */
class SettingsPreferencesTest extends TestCase
{
    use RefreshDatabase;

    private Merchant $merchant;

    protected function setUp(): void
    {
        parent::setUp();

        $this->merchant = Merchant::factory()->create();
    }

    private function as(string $role): void
    {
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $this->merchant->id, 'role' => $role]));
    }

    public function test_a_new_business_reads_the_defaults(): void
    {
        $this->as('viewer');

        $this->getJson('/api/v1/settings/preferences')
            ->assertOk()
            ->assertJsonPath('data.payouts.schedule', 'daily')
            ->assertJsonPath('data.notifications.failedPayments', false)
            ->assertJsonPath('data.system.timezone', 'Africa/Nairobi')
            ->assertJsonPath('data.contact.supportEmail', '');
    }

    public function test_saving_one_key_keeps_the_rest(): void
    {
        $this->as('admin');

        $this->patchJson('/api/v1/settings/preferences', ['payouts' => ['schedule' => 'weekly']])
            ->assertOk()
            ->assertJsonPath('data.payouts.schedule', 'weekly')
            ->assertJsonPath('data.payouts.receipts', true);

        $this->patchJson('/api/v1/settings/preferences', [
            'notifications' => ['failedPayments' => 1],
            'contact' => ['supportEmail' => 'help@duka.co.ke', 'website' => null],
        ])->assertOk();

        $this->assertSame('weekly', $this->merchant->fresh()->setting('payouts.schedule'));
        $this->getJson('/api/v1/settings/preferences')
            ->assertJsonPath('data.notifications.failedPayments', true)
            ->assertJsonPath('data.contact.supportEmail', 'help@duka.co.ke')
            ->assertJsonPath('data.contact.website', '');
    }

    public function test_unknown_or_bad_values_are_refused(): void
    {
        $this->as('admin');

        $this->patchJson('/api/v1/settings/preferences', ['theme' => ['dark' => true]])
            ->assertUnprocessable()
            ->assertJsonPath('message', 'Unknown settings: theme.');
        $this->patchJson('/api/v1/settings/preferences', ['payouts' => ['schedule' => 'hourly']])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('payouts.schedule');
        $this->patchJson('/api/v1/settings/preferences', ['payouts' => ['speed' => 'fast']])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('payouts');
        $this->patchJson('/api/v1/settings/preferences', ['contact' => ['supportEmail' => 'not-an-email']])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('contact.supportEmail');
        $this->patchJson('/api/v1/settings/preferences', ['system' => ['timezone' => 'Mars/Olympus']])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('system.timezone');

        $this->assertNull($this->merchant->fresh()->settings);
    }

    public function test_only_admins_change_preferences(): void
    {
        $this->as('operations');

        $this->patchJson('/api/v1/settings/preferences', ['payouts' => ['schedule' => 'monthly']])->assertForbidden();
        $this->getJson('/api/v1/settings/preferences')->assertOk()->assertJsonPath('data.payouts.schedule', 'daily');
    }
}
