<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\TransferRecipient;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<TransferRecipient>
 */
class TransferRecipientFactory extends Factory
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
            'public_id' => 'rcp_'.Str::lower(Str::random(12)),
            'name' => $this->faker->company(),
            'type' => 'mpesa',
            'account' => '2547'.$this->faker->numerify('########'),
            'bank' => null,
        ];
    }
}
