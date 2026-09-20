<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\Merchant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Customer>
 */
class CustomerFactory extends Factory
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
            'email' => $this->faker->unique()->safeEmail(),
            'phone' => '+254 7'.$this->faker->numerify('## ### ###'),
            'first_seen' => $this->faker->dateTimeBetween('-1 year')->format('Y-m-d'),
            'payments_count' => $this->faker->numberBetween(0, 40),
            'lifetime_spend' => $this->faker->numberBetween(0, 150000) * 100,
        ];
    }
}
