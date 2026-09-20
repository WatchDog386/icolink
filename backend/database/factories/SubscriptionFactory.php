<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\Merchant;
use App\Models\Plan;
use App\Models\Subscription;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Subscription>
 */
class SubscriptionFactory extends Factory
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
            'customer_id' => Customer::factory(),
            'plan_id' => Plan::factory(),
            'public_id' => 'subs_'.$this->faker->unique()->lexify('???'),
            'status' => $this->faker->randomElement(['active', 'active', 'past_due']),
            'current_period_end' => $this->faker->dateTimeBetween('now', '+30 days')->format('Y-m-d'),
            'cancel_at' => null,
        ];
    }
}
