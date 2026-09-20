<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\Plan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Plan>
 */
class PlanFactory extends Factory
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
            'public_id' => 'plan_'.$this->faker->unique()->lexify('???'),
            'name' => $this->faker->words(2, true),
            'amount' => $this->faker->numberBetween(100000, 5000000),
            'currency' => 'KES',
            'interval' => $this->faker->randomElement(['monthly', 'quarterly', 'yearly']),
            'status' => 'active',
            'subscribers_count' => $this->faker->numberBetween(0, 30),
        ];
    }
}
