<?php

use Carbon\Carbon;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Money leaving the platform, which until now was only ever recorded:
 *
 * - payout_accounts: where a business's settlements are paid (bank account
 *   or M-Pesa Paybill/Till), kept by the API instead of the browser;
 * - transfer_recipients: who a business sends transfers to;
 * - transfers (the payouts table), refunds and settlements get what they
 *   need to be carried out and tracked: recipient, provider reference,
 *   failure reason and completion time;
 * - payments get paid_at (when the money actually arrived, which settlement
 *   timing runs on) and the settlement that paid them out;
 * - merchants get settings (payout schedule, notifications and the like).
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('payout_accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('merchant_id')->constrained()->cascadeOnDelete();
            $table->string('public_id')->unique();
            // bank, or mpesa (a Paybill or Till).
            $table->string('kind');
            // Bank name, or "M-Pesa Paybill" / "M-Pesa Till".
            $table->string('provider');
            $table->string('account_name');
            $table->string('account_number');
            $table->string('branch')->nullable();
            $table->char('currency', 3)->default('KES');
            $table->boolean('is_primary')->default(false);
            $table->timestamps();

            $table->index(['merchant_id', 'is_primary']);
        });

        Schema::create('transfer_recipients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('merchant_id')->constrained()->cascadeOnDelete();
            $table->string('public_id')->unique();
            $table->string('name');
            // mpesa, airtel or bank.
            $table->string('type');
            // Phone number for mobile money, account number for a bank.
            $table->string('account');
            $table->string('bank')->nullable();
            $table->timestamps();

            $table->index('merchant_id');
        });

        Schema::table('payouts', function (Blueprint $table) {
            $table->foreignId('recipient_id')->nullable()->after('requested_by')->constrained('transfer_recipients')->nullOnDelete();
            $table->string('reason')->nullable()->after('channel');
            $table->string('provider_reference')->nullable()->after('reason');
            $table->string('failure_reason')->nullable()->after('status');
            // Sent to a rail (set once, so a retried job never sends twice),
            // and whether an operator has to carry it out by hand.
            $table->timestamp('dispatched_at')->nullable();
            $table->boolean('awaiting_operator')->default(false);

            $table->index('provider_reference');
        });

        Schema::table('refunds', function (Blueprint $table) {
            $table->foreignId('requested_by')->nullable()->after('payment_id')->constrained('users')->nullOnDelete();
            $table->string('provider_reference')->nullable()->after('reason');
            $table->string('failure_reason')->nullable()->after('status');
            $table->timestamp('completed_at')->nullable();
            // Sent to a rail (set once, so a retried job never sends twice),
            // and whether an operator has to carry it out by hand.
            $table->timestamp('dispatched_at')->nullable();
            $table->boolean('awaiting_operator')->default(false);

            $table->index('provider_reference');
        });

        Schema::table('settlements', function (Blueprint $table) {
            $table->foreignId('payout_account_id')->nullable()->after('merchant_id')->constrained()->nullOnDelete();
            // settlement (scheduled, covers payments) or withdrawal (asked
            // for by the business, straight from its balance).
            $table->string('kind')->default('settlement')->after('payout_account_id');
            // Taken off the payments' net before paying out: refunds and
            // transfers already sent from the balance.
            $table->bigInteger('deductions')->default(0)->after('fees');
            $table->string('reference')->nullable()->after('status');
            $table->string('failure_reason')->nullable()->after('reference');
            $table->timestamp('settled_at')->nullable();
            // Sent to a rail (set once, so a retried job never sends twice),
            // and whether an operator has to carry it out by hand.
            $table->timestamp('dispatched_at')->nullable();
            $table->boolean('awaiting_operator')->default(false);
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->timestamp('paid_at')->nullable()->after('status');
            $table->foreignId('settlement_id')->nullable()->after('paid_at')->constrained()->nullOnDelete();

            $table->index(['merchant_id', 'livemode', 'status', 'settlement_id']);
        });

        Schema::table('merchants', function (Blueprint $table) {
            $table->json('settings')->nullable();
        });

        // Payments that already succeeded were paid when they last changed.
        DB::table('payments')->where('status', 'success')->whereNull('paid_at')->update(['paid_at' => DB::raw('updated_at')]);

        // Settlements made before this (the demo data's) cover each day's
        // successful payments; link them, so those payments are never
        // settled a second time.
        DB::table('settlements')->orderBy('id')->each(function (object $settlement): void {
            $day = Carbon::parse($settlement->period);
            DB::table('payments')
                ->where('merchant_id', $settlement->merchant_id)
                ->where('status', 'success')
                ->whereNull('settlement_id')
                ->whereBetween('created_at', [$day->copy()->startOfDay(), $day->copy()->endOfDay()])
                ->update(['settlement_id' => $settlement->id]);
        });
    }

    /**
     * Reverse the migrations. Drops payout accounts and recipients with the
     * rest; transfers, refunds and settlements keep their original columns.
     */
    public function down(): void
    {
        Schema::table('merchants', function (Blueprint $table) {
            $table->dropColumn('settings');
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->dropIndex(['merchant_id', 'livemode', 'status', 'settlement_id']);
            $table->dropConstrainedForeignId('settlement_id');
            $table->dropColumn('paid_at');
        });

        Schema::table('settlements', function (Blueprint $table) {
            $table->dropConstrainedForeignId('payout_account_id');
            $table->dropColumn(['kind', 'deductions', 'reference', 'failure_reason', 'settled_at', 'dispatched_at', 'awaiting_operator']);
        });

        Schema::table('refunds', function (Blueprint $table) {
            $table->dropIndex(['provider_reference']);
            $table->dropConstrainedForeignId('requested_by');
            $table->dropColumn(['provider_reference', 'failure_reason', 'completed_at', 'dispatched_at', 'awaiting_operator']);
        });

        Schema::table('payouts', function (Blueprint $table) {
            $table->dropIndex(['provider_reference']);
            $table->dropConstrainedForeignId('recipient_id');
            $table->dropColumn(['reason', 'provider_reference', 'failure_reason', 'dispatched_at', 'awaiting_operator']);
        });

        Schema::dropIfExists('transfer_recipients');
        Schema::dropIfExists('payout_accounts');
    }
};
