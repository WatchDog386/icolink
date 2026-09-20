<?php

namespace Database\Factories;

use App\Models\ApiKey;
use App\Models\Merchant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

/**
 * @extends Factory<ApiKey>
 */
class ApiKeyFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $env = $this->faker->randomElement(['test', 'live']);

        return [
            'merchant_id' => Merchant::factory(),
            'created_by' => null,
            'label' => $this->faker->words(2, true),
            'prefix' => "pk_{$env}_".$this->faker->lexify('????').'…',
            'key_hash' => Hash::make($this->faker->uuid()),
            'env' => $env,
            'status' => 'active',
            'last_used_at' => $this->faker->dateTimeBetween('-12 days'),
        ];
    }
}
