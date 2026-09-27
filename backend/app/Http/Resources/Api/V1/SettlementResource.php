<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SettlementResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->public_id,
            // settlement (scheduled) or withdrawal (asked for).
            'kind' => $this->kind,
            'period' => $this->period?->toDateString(),
            'gross' => $this->gross,
            'fees' => $this->fees,
            // Refunds and transfers already paid out of these collections.
            'deductions' => $this->deductions,
            'net' => $this->net,
            'currency' => $this->currency,
            'status' => $this->status,
            'destination' => $this->payoutAccount?->describe(),
            'reference' => $this->reference,
            'failure_reason' => $this->failure_reason,
            'settled_at' => $this->settled_at?->toISOString(),
        ];
    }
}
