<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\Payment;
use App\Models\Refund;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Refund>
 */
class RefundFactory extends Factory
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
            'payment_id' => Payment::factory(),
            'public_id' => 'rfd_'.$this->faker->unique()->lexify('????'),
            'amount' => $this->faker->numberBetween(5000, 300000),
            'currency' => 'KES',
            'type' => $this->faker->randomElement(['full', 'partial', 'partial']),
            'status' => $this->faker->randomElement(['success', 'processing', 'failed']),
            'reason' => $this->faker->optional()->sentence(4),
        ];
    }
}
