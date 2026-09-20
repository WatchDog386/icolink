<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('merchant_id')->constrained()->cascadeOnDelete();
            $table->string('email');
            $table->string('phone')->nullable();
            $table->date('first_seen')->nullable();
            $table->unsignedInteger('payments_count')->default(0);
            $table->bigInteger('lifetime_spend')->default(0);
            $table->timestamps();

            $table->unique(['merchant_id', 'email']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('customers');
    }
};
