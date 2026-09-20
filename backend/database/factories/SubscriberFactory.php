<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\Plan;
use App\Models\Subscriber;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Subscriber>
 */
class SubscriberFactory extends Factory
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
            'plan_id' => Plan::factory(),
            'customer_email' => $this->faker->unique()->safeEmail(),
            'plan_name' => 'Monthly Retainer',
            'status' => $this->faker->randomElement(['active', 'active', 'past_due']),
            'next_billing' => $this->faker->dateTimeBetween('now', '+30 days')->format('Y-m-d'),
        ];
    }
}
