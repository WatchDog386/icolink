<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Brings the activation application up to what Paystack asks of a Kenyan
 * business: registration details, separate support and dispute contacts, a
 * structured address, any number of owners/directors with their IDs,
 * registration documents, M-Pesa or bank settlement and a named signatory.
 */
return new class extends Migration
{
    /** @var list<string> */
    private const COLUMNS = [
        'legal_name', 'registration_type', 'registration_number', 'registration_date', 'tax_pin', 'vat_number',
        'support_email', 'dispute_email', 'city', 'county', 'postal_code', 'registered_address_same',
        'registered_address', 'twitter', 'facebook', 'instagram', 'settlement_method', 'settlement_currency',
        'mpesa_number', 'signatory_name', 'signatory_title',
    ];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('compliance_profiles', function (Blueprint $table) {
            // Profile: registration, for registered businesses.
            $table->string('legal_name')->nullable()->after('trading_name');
            $table->string('registration_type')->nullable()->after('business_type');
            $table->string('registration_number')->nullable()->after('registration_type');
            $table->date('registration_date')->nullable()->after('registration_number');
            $table->string('tax_pin')->nullable()->after('registration_date');
            $table->string('vat_number')->nullable()->after('tax_pin');

            // Contact.
            $table->string('support_email')->nullable()->after('contact_phone');
            $table->string('dispute_email')->nullable()->after('support_email');
            $table->string('city')->nullable()->after('address');
            $table->string('county')->nullable()->after('city');
            $table->string('postal_code')->nullable()->after('county');
            $table->boolean('registered_address_same')->nullable()->after('postal_code');
            $table->text('registered_address')->nullable()->after('registered_address_same');
            $table->string('twitter')->nullable()->after('website');
            $table->string('facebook')->nullable()->after('twitter');
            $table->string('instagram')->nullable()->after('facebook');

            // Settlement: a bank account, or M-Pesa for a starter business.
            $table->string('settlement_method')->nullable()->after('instagram');
            $table->char('settlement_currency', 3)->nullable()->after('settlement_method');
            $table->string('mpesa_number')->nullable()->after('account_type');

            // Service agreement: who signed it on the business's behalf.
            $table->string('signatory_name')->nullable()->after('data_processing_accepted');
            $table->string('signatory_title')->nullable()->after('signatory_name');
        });

        Schema::create('compliance_people', function (Blueprint $table) {
            $table->id();
            $table->foreignId('compliance_profile_id')->constrained()->cascadeOnDelete();
            $table->string('role');
            $table->string('first_name');
            $table->string('last_name');
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->date('dob')->nullable();
            $table->string('nationality')->nullable();
            $table->string('id_type')->nullable();
            $table->string('id_number')->nullable();
            $table->string('kra_pin')->nullable();
            $table->text('address')->nullable();
            $table->unsignedTinyInteger('ownership_percent')->nullable();
            $table->boolean('is_pep')->nullable();
            $table->timestamps();
        });

        Schema::create('compliance_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('compliance_profile_id')->constrained()->cascadeOnDelete();
            // Set for a person's ID; null for the business's own documents.
            $table->foreignId('compliance_person_id')->nullable()->constrained('compliance_people')->cascadeOnDelete();
            $table->string('type');
            $table->string('path');
            $table->string('original_name');
            $table->string('mime_type');
            $table->unsignedInteger('size');
            $table->timestamps();

            $table->index(['compliance_profile_id', 'type']);
        });
    }

    /**
     * Reverse the migrations. Drops every answer, person and document record
     * added here; uploaded files stay on disk.
     */
    public function down(): void
    {
        Schema::dropIfExists('compliance_documents');
        Schema::dropIfExists('compliance_people');

        Schema::table('compliance_profiles', function (Blueprint $table) {
            $table->dropColumn(self::COLUMNS);
        });
    }
};
