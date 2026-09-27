<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\PayoutAccount;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<PayoutAccount>
 */
class PayoutAccountFactory extends Factory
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
            'public_id' => 'pa_'.Str::lower(Str::random(12)),
            'kind' => 'bank',
            'provider' => 'Equity Bank Kenya',
            'account_name' => $this->faker->company().' Ltd',
            'account_number' => $this->faker->numerify('01702#########'),
            'branch' => 'Westlands',
            'currency' => 'KES',
            'is_primary' => true,
        ];
    }
}
