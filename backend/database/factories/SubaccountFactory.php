<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\Subaccount;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Subaccount>
 */
class SubaccountFactory extends Factory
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
            'public_id' => 'sub_'.$this->faker->unique()->lexify('???'),
            'name' => $this->faker->company().' - '.$this->faker->city(),
            'email' => $this->faker->unique()->companyEmail(),
            'status' => $this->faker->randomElement(['active', 'active', 'pending']),
        ];
    }
}
