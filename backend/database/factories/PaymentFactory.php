<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\Merchant;
use App\Models\Payment;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $amount = $this->faker->numberBetween(1250, 30000) * 100;
        $fee = (int) round($amount * 0.015) + 1000;

        return [
            'livemode' => true,
            'merchant_id' => Merchant::factory(),
            'customer_id' => Customer::factory(),
            'reference' => 'ORDER-'.$this->faker->unique()->numberBetween(10000, 99999),
            'access_code' => Str::random(24),
            'provider_reference' => 'QHK'.$this->faker->unique()->bothify('#####'),
            'amount' => $amount,
            'fee_amount' => $fee,
            'net_amount' => $amount - $fee,
            'currency' => 'KES',
            'provider' => $this->faker->randomElement(['mpesa', 'mpesa', 'mpesa', 'airtel', 'card']),
            'status' => $this->faker->randomElement(['success', 'success', 'success', 'pending', 'failed', 'processing']),
            'checkout_url' => null,
            'idempotency_key' => null,
            'created_at' => $this->faker->dateTimeBetween('-30 days'),
        ];
    }

    /** A test-mode payment: never reaches a live balance or settlement. */
    public function test(): static
    {
        return $this->state(fn (): array => ['livemode' => false]);
    }
}
