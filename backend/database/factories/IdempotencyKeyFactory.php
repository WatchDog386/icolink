<?php

namespace Database\Factories;

use App\Models\IdempotencyKey;
use App\Models\Merchant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<IdempotencyKey>
 */
class IdempotencyKeyFactory extends Factory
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
            'key' => $this->faker->unique()->uuid(),
            'request_hash' => hash('sha256', $this->faker->uuid()),
            'response_code' => 201,
            'response_body' => ['status' => true],
            'locked_until' => null,
        ];
    }
}
