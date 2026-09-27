<?php

namespace Database\Factories;

use App\Models\CompliancePerson;
use App\Models\ComplianceProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CompliancePerson>
 */
class CompliancePersonFactory extends Factory
{
    /**
     * Define the model's default state: a Kenyan sole owner, complete apart
     * from the copy of their ID.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'compliance_profile_id' => ComplianceProfile::factory(),
            'role' => 'owner',
            'first_name' => $this->faker->firstName(),
            'last_name' => $this->faker->lastName(),
            'email' => $this->faker->safeEmail(),
            'phone' => '+2547'.$this->faker->numerify('########'),
            'dob' => $this->faker->dateTimeBetween('-60 years', '-20 years')->format('Y-m-d'),
            'nationality' => 'Kenyan',
            'id_type' => 'national_id',
            'id_number' => $this->faker->numerify('########'),
            'kra_pin' => 'A'.$this->faker->numerify('#########').'Z',
            'address' => $this->faker->streetAddress().', Nairobi',
            'ownership_percent' => 100,
            'is_pep' => false,
        ];
    }

    public function director(): static
    {
        return $this->state(fn (): array => ['role' => 'director', 'ownership_percent' => null]);
    }
}
