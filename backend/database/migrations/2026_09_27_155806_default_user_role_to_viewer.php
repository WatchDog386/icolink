<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Team roles now decide what each member may do (App\Support\Permissions),
 * and "member" was never one of them. A user whose role was never set gets
 * the least access: viewer.
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('users')->where('role', 'member')->update(['role' => 'viewer']);

        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('viewer')->change();
        });
    }

    /**
     * Reverse the migrations. Viewers stay viewers; only the default goes back.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('member')->change();
        });
    }
};
