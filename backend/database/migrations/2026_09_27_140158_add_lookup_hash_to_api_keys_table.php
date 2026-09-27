<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * A SHA-256 of each secret key, so a request's key is found with one indexed
 * lookup instead of a bcrypt check per candidate. Keys are long random
 * strings, so a fast hash is safe here (bcrypt's slowness only protects
 * guessable secrets like passwords).
 *
 * Existing keys have no lookup hash yet: the middleware fills it in the first
 * time each one is used, after verifying it the old way.
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('api_keys', function (Blueprint $table) {
            $table->string('lookup_hash', 64)->nullable()->unique()->after('key_hash');
            $table->index('prefix');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('api_keys', function (Blueprint $table) {
            $table->dropIndex(['prefix']);
            $table->dropUnique(['lookup_hash']);
            $table->dropColumn('lookup_hash');
        });
    }
};
