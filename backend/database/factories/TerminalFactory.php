<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\Terminal;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Terminal>
 */
class TerminalFactory extends Factory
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
            'public_id' => 'trm_'.$this->faker->unique()->lexify('???'),
            'label' => $this->faker->randomElement(['Shop Counter', 'Warehouse POS', 'Pop-up Event']).' #'.$this->faker->numberBetween(1, 9),
            'location' => $this->faker->randomElement(['Nairobi CBD', 'Industrial Area', 'Westlands Mall']),
            'status' => $this->faker->randomElement(['online', 'online', 'offline']),
            'last_seen_at' => $this->faker->dateTimeBetween('-3 hours'),
        ];
    }
}
