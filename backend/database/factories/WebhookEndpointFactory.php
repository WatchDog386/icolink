<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\WebhookEndpoint;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<WebhookEndpoint>
 */
class WebhookEndpointFactory extends Factory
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
            'url' => 'https://'.$this->faker->domainName().'/hooks',
            'secret' => 'whsec_'.$this->faker->lexify('????????????????????????????????'),
            'status' => 'active',
        ];
    }
}
