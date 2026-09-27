<?php

namespace Tests\Feature;

use App\Models\ComplianceProfile;
use App\Models\JournalLine;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DemoBusinessCommandTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // The command writes placeholder PDFs for the application's documents.
        Storage::fake('local');
    }

    private function owner(): User
    {
        $merchant = Merchant::factory()->create(['status' => 'active', 'trading_name' => "grace's Business"]);

        return User::factory()->create([
            'name' => 'Grace Wanjiru',
            'merchant_id' => $merchant->id,
            'role' => 'admin',
        ]);
    }

    public function test_it_names_the_business_completes_compliance_and_fills_a_balanced_ledger(): void
    {
        $owner = $this->owner();

        $this->artisan('triopay:demo-business', ['email' => $owner->email, '--name' => 'Wanjiru Organics', '--days' => 14])
            ->assertSuccessful();

        $merchant = $owner->merchant()->first();
        $this->assertSame('Wanjiru Organics', $merchant->trading_name);
        $this->assertSame('active', $merchant->status);

        $profile = ComplianceProfile::where('merchant_id', $merchant->id)->firstOrFail();
        $this->assertSame('approved', $profile->status);
        $this->assertSame([], $profile->missingFields());
        foreach ($profile->documents as $document) {
            Storage::disk('local')->assertExists($document->path);
        }

        $this->assertGreaterThan(0, Payment::where('merchant_id', $merchant->id)->where('status', 'success')->count());

        $lines = JournalLine::where('merchant_id', $merchant->id);
        $this->assertSame((int) (clone $lines)->sum('debit'), (int) (clone $lines)->sum('credit'));

        $balance = (int) (clone $lines)->where('account', 'merchant_balance')->sum('credit')
            - (int) (clone $lines)->where('account', 'merchant_balance')->sum('debit');
        $this->assertGreaterThanOrEqual(0, $balance);

        $this->actingAs($owner)->getJson('/api/v1/insights?days=14')
            ->assertOk()
            ->assertJsonPath('currency', 'KES');
    }

    public function test_it_refuses_to_overwrite_a_business_with_payments_unless_fresh(): void
    {
        $owner = $this->owner();
        $this->artisan('triopay:demo-business', ['email' => $owner->email, '--days' => 7])->assertSuccessful();
        $count = Payment::where('merchant_id', $owner->merchant_id)->count();

        $this->artisan('triopay:demo-business', ['email' => $owner->email, '--days' => 7])->assertFailed();
        $this->assertSame($count, Payment::where('merchant_id', $owner->merchant_id)->count());

        $this->artisan('triopay:demo-business', ['email' => $owner->email, '--days' => 7, '--fresh' => true])
            ->assertSuccessful();
        $this->assertSame(
            (int) JournalLine::where('merchant_id', $owner->merchant_id)->sum('debit'),
            (int) JournalLine::where('merchant_id', $owner->merchant_id)->sum('credit'),
        );
    }

    public function test_it_only_runs_for_a_business_owner(): void
    {
        $owner = $this->owner();
        $member = User::factory()->create(['merchant_id' => $owner->merchant_id, 'role' => 'support']);

        $this->artisan('triopay:demo-business', ['email' => $member->email])->assertFailed();
        $this->artisan('triopay:demo-business', ['email' => 'nobody@example.co.ke'])->assertFailed();
        $this->assertSame(0, Payment::where('merchant_id', $owner->merchant_id)->count());
    }
}
