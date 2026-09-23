<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * `two_factor_enabled` already existed as a display flag with nothing
     * behind it. These columns hold the actual credential.
     *
     * The secret and the recovery codes are encrypted at rest via the model's
     * `encrypted` casts — a leaked database dump should not hand an attacker
     * working second factors. `two_factor_confirmed_at` separates "a secret
     * has been issued" from "the user proved they can generate codes from
     * it": enrolment is only in force once they confirm, so a half-finished
     * setup can never lock anyone out.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->text('two_factor_secret')->nullable()->after('two_factor_enabled');
            $table->text('two_factor_recovery_codes')->nullable()->after('two_factor_secret');
            $table->timestamp('two_factor_confirmed_at')->nullable()->after('two_factor_recovery_codes');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'two_factor_secret',
                'two_factor_recovery_codes',
                'two_factor_confirmed_at',
            ]);
        });
    }
};
