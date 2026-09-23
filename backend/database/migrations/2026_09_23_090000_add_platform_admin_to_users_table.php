<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Platform operators are a different thing from merchant admins.
 *
 * `role` says what a user may do inside their own merchant; this flag says
 * they may act across every merchant on the gateway. Kept as a separate
 * column rather than another `role` value so the two can never be confused,
 * and so a platform admin still belongs to a merchant if they have one.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->boolean('is_platform_admin')->default(false)->after('role');
            $table->index('is_platform_admin');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropIndex(['is_platform_admin']);
            $table->dropColumn('is_platform_admin');
        });
    }
};
