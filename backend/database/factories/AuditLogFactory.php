<?php

namespace Database\Factories;

use App\Models\AuditLog;
use App\Models\Merchant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AuditLog>
 */
class AuditLogFactory extends Factory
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
            'user_id' => null,
            'actor' => $this->faker->randomElement(['grace@icolink.co.ke', 'dev@duka.co.ke', 'system']),
            'action' => $this->faker->randomElement(['login_success', 'merchant_approved', 'payout_failed', 'api_key_revoked']),
            'resource' => 'res_'.$this->faker->lexify('????'),
            'ip' => $this->faker->ipv4(),
            'user_agent' => 'ICOLINK-Dashboard/1.0',
        ];
    }
}
