<?php

namespace App\Services;

class FeeService
{
    /** @var array<string, array{rate: float, fixed: int}> */
    private array $table = [
        'mpesa' => ['rate' => 0.015, 'fixed' => 1000],
        'airtel' => ['rate' => 0.016, 'fixed' => 1000],
        'card' => ['rate' => 0.029, 'fixed' => 1500],
    ];

    /**
     * Compute the gateway fee for an amount in minor units.
     */
    public function forAmount(int $minor, string $provider): int
    {
        $rule = $this->table[$provider] ?? $this->table['mpesa'];

        return (int) round($minor * $rule['rate']) + $rule['fixed'];
    }
}
