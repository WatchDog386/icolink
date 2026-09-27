<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\PaymentLink;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PaymentLink>
 */
class PaymentLinkFactory extends Factory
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
            'public_id' => 'lnk_'.$this->faker->unique()->lexify('??????????'),
            'title' => $this->faker->words(3, true),
            'amount' => $this->faker->numberBetween(10000, 5000000),
            'currency' => 'KES',
            'uses' => $this->faker->numberBetween(0, 250),
            'status' => $this->faker->randomElement(['active', 'active', 'expired']),
            'expires_at' => $this->faker->dateTimeBetween('now', '+30 days')->format('Y-m-d'),
        ];
    }
}
