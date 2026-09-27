<?php

namespace Database\Factories;

use App\Models\JournalLine;
use App\Models\Merchant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<JournalLine>
 */
class JournalLineFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $amount = $this->faker->numberBetween(1000, 500000);

        return [
            'livemode' => true,
            'merchant_id' => Merchant::factory(),
            'payment_id' => null,
            'account' => $this->faker->randomElement(['clearing', 'mpesa_suspense', 'fees_receivable', 'revenue_fees']),
            'debit' => $amount,
            'credit' => 0,
            'currency' => 'KES',
            'narration' => $this->faker->sentence(4),
        ];
    }
}
