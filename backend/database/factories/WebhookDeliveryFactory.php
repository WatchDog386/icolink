<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\WebhookDelivery;
use App\Models\WebhookEndpoint;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<WebhookDelivery>
 */
class WebhookDeliveryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $delivered = $this->faker->boolean(75);

        return [
            'merchant_id' => Merchant::factory(),
            'webhook_endpoint_id' => WebhookEndpoint::factory(),
            'event_id' => 'evt_'.$this->faker->unique()->numberBetween(1000, 9999),
            'event' => $this->faker->randomElement(['payment.success', 'payment.failed', 'refund.success', 'payout.success']),
            'payload' => ['id' => $this->faker->uuid()],
            'response_code' => $delivered ? 200 : 500,
            'attempts' => $delivered ? 1 : $this->faker->numberBetween(2, 5),
            'status' => $delivered ? 'delivered' : 'retrying',
        ];
    }
}
