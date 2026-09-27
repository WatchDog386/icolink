<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * TrioPay's hosted checkout.
 *
 * - payments.access_code: the unguessable part of a payment's checkout URL
 *   (/pay/{access_code}). References are chosen by merchants, so they are
 *   neither unique across businesses nor secret.
 * - payments.payment_link_id: the payment link a payment was made through.
 * - payment_links.livemode: a link takes test or live money, like the
 *   dashboard mode it was made in.
 * - payment_links.description: shown to customers under the title.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->string('access_code', 40)->nullable()->unique()->after('reference');
            $table->foreignId('payment_link_id')->nullable()->after('customer_id')->constrained()->nullOnDelete();
        });

        Schema::table('payment_links', function (Blueprint $table) {
            $table->boolean('livemode')->default(true)->after('merchant_id');
            $table->text('description')->nullable()->after('title');
        });

        // Existing links take the money their business could take: live once
        // approved, test until then.
        DB::table('payment_links')
            ->whereIn('merchant_id', DB::table('merchants')->where('status', '!=', 'active')->select('id'))
            ->update(['livemode' => false]);

        DB::table('payments')->whereNull('access_code')->select('id')->chunkById(500, function ($rows): void {
            foreach ($rows as $row) {
                DB::table('payments')->where('id', $row->id)->update(['access_code' => Str::random(24)]);
            }
        });
    }

    public function down(): void
    {
        Schema::table('payment_links', function (Blueprint $table) {
            $table->dropColumn(['livemode', 'description']);
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('payment_link_id');
            $table->dropUnique(['access_code']);
            $table->dropColumn('access_code');
        });
    }
};
