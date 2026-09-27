<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The single owner that used to live on the profile moves into
 * compliance_people, so a starter business and a limited company with five
 * directors are recorded the same way. Existing bank details are marked as
 * bank settlement.
 */
return new class extends Migration
{
    /** @var list<string> */
    private const OWNER_COLUMNS = [
        'owner_name', 'owner_id_type', 'owner_id_number', 'owner_dob', 'owner_nationality', 'ownership_percent',
    ];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('compliance_profiles')->whereNotNull('owner_name')->orderBy('id')->each(function (object $profile): void {
            $name = trim((string) $profile->owner_name);
            [$first, $last] = str_contains($name, ' ') ? explode(' ', $name, 2) : [$name, ''];

            DB::table('compliance_people')->insert([
                'compliance_profile_id' => $profile->id,
                'role' => $profile->business_type === 'registered' ? 'director_shareholder' : 'owner',
                'first_name' => $first,
                'last_name' => trim($last),
                'email' => $profile->contact_email,
                'phone' => $profile->contact_phone,
                'dob' => $profile->owner_dob,
                'nationality' => $profile->owner_nationality,
                'id_type' => $profile->owner_id_type,
                'id_number' => $profile->owner_id_number,
                'ownership_percent' => $profile->ownership_percent,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        DB::table('compliance_profiles')
            ->whereNotNull('bank_name')
            ->whereNull('settlement_method')
            ->update(['settlement_method' => 'bank', 'settlement_currency' => 'KES']);

        Schema::table('compliance_profiles', function (Blueprint $table) {
            $table->dropColumn(self::OWNER_COLUMNS);
        });
    }

    /**
     * Reverse the migrations. Only the first person on each application can
     * go back on the profile as its owner; any others stay in
     * compliance_people until that table is dropped.
     */
    public function down(): void
    {
        Schema::table('compliance_profiles', function (Blueprint $table) {
            $table->string('owner_name')->nullable();
            $table->string('owner_id_type')->nullable();
            $table->string('owner_id_number')->nullable();
            $table->string('owner_dob')->nullable();
            $table->string('owner_nationality')->nullable();
            $table->unsignedTinyInteger('ownership_percent')->nullable();
        });

        DB::table('compliance_people')->orderBy('id')->get()->unique('compliance_profile_id')->each(function (object $person): void {
            DB::table('compliance_profiles')->where('id', $person->compliance_profile_id)->update([
                'owner_name' => trim("{$person->first_name} {$person->last_name}"),
                'owner_id_type' => $person->id_type,
                'owner_id_number' => $person->id_number,
                'owner_dob' => $person->dob,
                'owner_nationality' => $person->nationality,
                'ownership_percent' => $person->ownership_percent,
            ]);
        });
    }
};
