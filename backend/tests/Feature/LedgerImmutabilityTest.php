<?php

namespace Tests\Feature;

use App\Models\JournalLine;
use App\Models\Merchant;
use App\Services\LedgerService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LedgerImmutabilityTest extends TestCase
{
    use RefreshDatabase;

    public function test_posting_requires_balanced_lines(): void
    {
        $merchant = Merchant::factory()->create();
        $ledger = app(LedgerService::class);

        $this->expectException(\LogicException::class);

        $ledger->post($merchant, null, [
            ['account' => 'clearing', 'debit' => 5000],
            ['account' => 'mpesa_suspense', 'credit' => 4999],
        ]);
    }

    public function test_posted_lines_cannot_be_updated_or_deleted(): void
    {
        $merchant = Merchant::factory()->create();
        $ledger = app(LedgerService::class);

        $ledger->post($merchant, null, [
            ['account' => 'clearing', 'debit' => 5000],
            ['account' => 'mpesa_suspense', 'credit' => 5000],
        ]);

        $line = JournalLine::firstOrFail();

        try {
            $line->update(['narration' => 'tampered']);
            $this->fail('Updating a journal line should throw.');
        } catch (\LogicException) {
            $this->assertTrue(true);
        }

        try {
            $line->delete();
            $this->fail('Deleting a journal line should throw.');
        } catch (\LogicException) {
            $this->assertTrue(true);
        }

        $this->assertEquals(2, JournalLine::count());
    }

    public function test_balance_derives_from_history(): void
    {
        $merchant = Merchant::factory()->create();
        $ledger = app(LedgerService::class);

        $ledger->post($merchant, null, [
            ['account' => 'clearing', 'debit' => 5000],
            ['account' => 'mpesa_suspense', 'credit' => 5000],
        ]);
        $ledger->post($merchant, null, [
            ['account' => 'mpesa_suspense', 'debit' => 5000],
            ['account' => 'merchant_balance', 'credit' => 4850],
            ['account' => 'revenue_fees', 'credit' => 150],
        ]);

        // Credit-normal presentation: credits read positive, debits negative.
        $this->assertSame(-5000, $ledger->balance($merchant, 'clearing'));
        $this->assertSame(0, $ledger->balance($merchant, 'mpesa_suspense'));
        $this->assertSame(4850, $ledger->balance($merchant, 'merchant_balance'));
        $this->assertSame(150, $ledger->balance($merchant, 'revenue_fees'));
    }
}
