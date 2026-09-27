<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Test mode and live mode, kept apart as on Paystack: every payment, ledger
 * line, refund, transfer and report says which mode it belongs to, and each
 * mode sees only its own. Test-mode money never reaches a live balance, a
 * settlement or the operator's figures.
 *
 * New rows default to test (false) so a code path that forgets to set the
 * flag can never inflate a live balance. Existing rows are live when their
 * business is approved (active), test otherwise.
 */
return new class extends Migration
{
    /** @var list<string> */
    private const TABLES = ['payments', 'journal_lines', 'refunds', 'payouts', 'reports'];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        foreach (self::TABLES as $table) {
            Schema::table($table, function (Blueprint $blueprint) {
                $blueprint->boolean('livemode')->default(false);
            });

            DB::table($table)
                ->whereIn('merchant_id', DB::table('merchants')->where('status', 'active')->select('id'))
                ->update(['livemode' => true]);
        }

        Schema::table('payments', function (Blueprint $table) {
            $table->index(['merchant_id', 'livemode', 'created_at']);
        });

        Schema::table('journal_lines', function (Blueprint $table) {
            $table->index(['merchant_id', 'livemode', 'account', 'currency']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropIndex(['merchant_id', 'livemode', 'created_at']);
        });

        Schema::table('journal_lines', function (Blueprint $table) {
            $table->dropIndex(['merchant_id', 'livemode', 'account', 'currency']);
        });

        foreach (self::TABLES as $table) {
            Schema::table($table, function (Blueprint $blueprint) {
                $blueprint->dropColumn('livemode');
            });
        }
    }
};
