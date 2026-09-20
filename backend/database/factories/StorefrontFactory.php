<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\Storefront;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Storefront>
 */
class StorefrontFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = $this->faker->words(2, true);

        return [
            'merchant_id' => Merchant::factory(),
            'public_id' => 'store_'.$this->faker->unique()->lexify('???'),
            'name' => $name,
            'slug' => str($name)->slug().'-'.$this->faker->unique()->lexify('??'),
            'status' => $this->faker->randomElement(['live', 'draft']),
            'products_count' => $this->faker->numberBetween(0, 15),
        ];
    }
}
