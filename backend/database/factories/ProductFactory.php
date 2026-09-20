<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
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
            'public_id' => 'prod_'.$this->faker->unique()->lexify('???'),
            'name' => $this->faker->words(2, true),
            'description' => $this->faker->sentence(6),
            'price' => $this->faker->numberBetween(50000, 30000000),
            'currency' => 'KES',
            'active' => $this->faker->boolean(80),
        ];
    }
}
