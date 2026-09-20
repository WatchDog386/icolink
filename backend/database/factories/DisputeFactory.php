<?php

namespace Database\Factories;

use App\Models\Dispute;
use App\Models\Merchant;
use App\Models\Payment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Dispute>
 */
class DisputeFactory extends Factory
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
            'payment_id' => Payment::factory(),
            'public_id' => 'dsp_'.$this->faker->unique()->lexify('???'),
            'customer_email' => $this->faker->safeEmail(),
            'amount' => $this->faker->numberBetween(5000, 300000),
            'currency' => 'KES',
            'status' => $this->faker->randomElement(['needs_response', 'under_review', 'won']),
            'reason' => $this->faker->randomElement(['Product not received', 'Duplicate charge', 'Fraudulent transaction']),
            'respond_by' => $this->faker->dateTimeBetween('now', '+7 days')->format('Y-m-d'),
        ];
    }
}
