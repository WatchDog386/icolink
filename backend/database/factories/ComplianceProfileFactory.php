<?php

namespace Database\Factories;

use App\Models\ComplianceProfile;
use App\Models\Merchant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ComplianceProfile>
 */
class ComplianceProfileFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'merchant_id' => Merchant::factory(),
            'country' => 'KE',
            'industry' => 'digital',
            'category' => 'Web development and programming',
            'trading_name' => $this->faker->company(),
            'size' => '1-5',
            'annual_volume' => 'KES 100,000',
            'description' => $this->faker->paragraph(),
            'business_type' => 'starter',
            'status' => 'draft',
        ];
    }
}
