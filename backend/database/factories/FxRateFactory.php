<?php

namespace Database\Factories;

use App\Models\FxRate;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<FxRate>
 */
class FxRateFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $from = $this->faker->randomElement(['USD', 'EUR', 'GBP', 'NGN']);

        return [
            'pair' => "{$from}/KES",
            'from' => $from,
            'to' => 'KES',
            'rate' => $this->faker->randomFloat(2, 0.3, 190),
            'change' => $this->faker->randomFloat(1, -2, 2),
        ];
    }
}
