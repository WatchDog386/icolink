<?php

namespace Database\Factories;

use App\Models\ComplianceDocument;
use App\Models\ComplianceProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ComplianceDocument>
 */
class ComplianceDocumentFactory extends Factory
{
    /**
     * Define the model's default state. Only the record: tests that read the
     * file itself put one on a faked disk at this path.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'compliance_profile_id' => ComplianceProfile::factory(),
            'compliance_person_id' => null,
            'type' => 'kra_pin_certificate',
            'path' => 'compliance/'.$this->faker->uuid().'.pdf',
            'original_name' => 'kra-pin.pdf',
            'mime_type' => 'application/pdf',
            'size' => 48_000,
        ];
    }
}
