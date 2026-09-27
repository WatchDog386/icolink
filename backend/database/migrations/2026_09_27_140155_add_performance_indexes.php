<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Indexes for the queries that run on every request or every callback, so
 * they stay index lookups as the tables grow:
 *
 * - payments by created_at (operator overview and health windows), by
 *   status + created_at (successful volume in a window) and by
 *   provider_reference (every M-Pesa callback finds its payment by it);
 * - journal lines by merchant, account and currency (balances and history);
 * - webhook deliveries by created_at (health window);
 * - settlements, disputes and refunds as the dashboard filters them.
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->index('created_at');
            $table->index(['status', 'created_at']);
            $table->index('provider_reference');
        });

        Schema::table('journal_lines', function (Blueprint $table) {
            $table->index(['merchant_id', 'account', 'currency']);
        });

        Schema::table('webhook_deliveries', function (Blueprint $table) {
            $table->index('created_at');
        });

        Schema::table('settlements', function (Blueprint $table) {
            $table->index(['merchant_id', 'currency', 'status']);
        });

        Schema::table('disputes', function (Blueprint $table) {
            $table->index(['merchant_id', 'status']);
        });

        Schema::table('refunds', function (Blueprint $table) {
            $table->index(['merchant_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropIndex(['created_at']);
            $table->dropIndex(['status', 'created_at']);
            $table->dropIndex(['provider_reference']);
        });

        Schema::table('journal_lines', function (Blueprint $table) {
            $table->dropIndex(['merchant_id', 'account', 'currency']);
        });

        Schema::table('webhook_deliveries', function (Blueprint $table) {
            $table->dropIndex(['created_at']);
        });

        Schema::table('settlements', function (Blueprint $table) {
            $table->dropIndex(['merchant_id', 'currency', 'status']);
        });

        Schema::table('disputes', function (Blueprint $table) {
            $table->dropIndex(['merchant_id', 'status']);
        });

        Schema::table('refunds', function (Blueprint $table) {
            $table->dropIndex(['merchant_id', 'created_at']);
        });
    }
};
