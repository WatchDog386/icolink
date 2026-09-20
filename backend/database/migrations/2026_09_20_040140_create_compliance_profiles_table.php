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
        Schema::create('compliance_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('merchant_id')->unique()->constrained()->cascadeOnDelete();
            $table->char('country', 2)->nullable();
            $table->string('industry')->nullable();
            $table->string('category')->nullable();
            $table->string('trading_name')->nullable();
            $table->string('size')->nullable();
            $table->string('annual_volume')->nullable();
            $table->text('description')->nullable();
            $table->string('business_type')->nullable();
            $table->string('contact_name')->nullable();
            $table->string('contact_email')->nullable();
            $table->string('contact_phone')->nullable();
            $table->text('address')->nullable();
            $table->string('website')->nullable();
            $table->string('owner_name')->nullable();
            $table->string('owner_id_type')->nullable();
            $table->string('owner_id_number')->nullable();
            $table->string('owner_dob')->nullable();
            $table->string('owner_nationality')->nullable();
            $table->unsignedTinyInteger('ownership_percent')->nullable();
            $table->string('bank_name')->nullable();
            $table->string('account_name')->nullable();
            $table->string('account_number')->nullable();
            $table->string('branch_code')->nullable();
            $table->string('account_type')->nullable();
            $table->boolean('terms_accepted')->default(false);
            $table->boolean('privacy_accepted')->default(false);
            $table->boolean('aml_acknowledged')->default(false);
            $table->boolean('data_processing_accepted')->default(false);
            $table->string('status')->default('draft');
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('compliance_profiles');
    }
};
