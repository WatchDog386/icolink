<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\Settlement;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Settlement>
 */
class SettlementFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $gross = $this->faker->numberBetween(500000, 20000000);
        $fees = (int) round($gross * 0.018);

        return [
            'merchant_id' => Merchant::factory(),
            'public_id' => 'stl_'.$this->faker->unique()->lexify('????'),
            'period' => $this->faker->dateTimeBetween('-30 days')->format('Y-m-d'),
            'gross' => $gross,
            'fees' => $fees,
            'net' => $gross - $fees,
            'currency' => 'KES',
            'status' => $this->faker->randomElement(['pending', 'processing', 'settled']),
        ];
    }
}
