<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The merchant's answer to a dispute: the evidence they sent with a
     * decline, and when they answered either way.
     */
    public function up(): void
    {
        Schema::table('disputes', function (Blueprint $table) {
            $table->text('evidence')->nullable()->after('respond_by');
            $table->timestamp('responded_at')->nullable()->after('evidence');
        });
    }

    public function down(): void
    {
        Schema::table('disputes', function (Blueprint $table) {
            $table->dropColumn(['evidence', 'responded_at']);
        });
    }
};
