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
            'period' => $this->period?->toDateString(),
            'gross' => $this->gross,
            'fees' => $this->fees,
            'net' => $this->net,
            'currency' => $this->currency,
            'status' => $this->status,
        ];
    }
}
