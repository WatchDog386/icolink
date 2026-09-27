<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\Report;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Report>
 */
class ReportFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $kind = $this->faker->randomElement(['transactions', 'revenue', 'fees', 'payouts', 'refunds', 'settlements']);

        return [
            'livemode' => true,
            'merchant_id' => Merchant::factory(),
            'requested_by' => null,
            'kind' => $kind,
            'format' => 'csv',
            'status' => 'ready',
            'filename' => "{$kind}_".$this->faker->date('Y-m-d').'.csv',
            'path' => null,
        ];
    }
}
