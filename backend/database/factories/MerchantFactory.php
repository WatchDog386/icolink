<?php

namespace Database\Factories;

use App\Models\Merchant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Merchant>
 */
class MerchantFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'public_id' => 'mch_'.$this->faker->unique()->lexify('??????'),
            'trading_name' => $this->faker->company(),
            'legal_name' => $this->faker->company().' Ltd',
            'email' => $this->faker->unique()->companyEmail(),
            'phone' => '+2547'.$this->faker->numerify('########'),
            'country' => 'KE',
            'status' => 'active',
        ];
    }
}
