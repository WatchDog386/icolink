<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\Payout;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payout>
 */
class PayoutFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'livemode' => true,
            'merchant_id' => Merchant::factory(),
            'requested_by' => null,
            'public_id' => 'po_'.$this->faker->unique()->lexify('??????'),
            'amount' => $this->faker->numberBetween(50000, 12000000),
            'currency' => 'KES',
            'channel' => $this->faker->randomElement(['M-Pesa B2C', 'Bank / Pesalink']),
            'status' => $this->faker->randomElement(['requested', 'processing', 'success', 'failed']),
            'settled_at' => null,
        ];
    }
}
