<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PayoutResource extends JsonResource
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
            'amount' => $this->amount,
            'currency' => $this->currency,
            'channel' => $this->channel,
            'status' => $this->status,
            'requested' => $this->created_at?->toDateString(),
            'settled_at' => $this->settled_at?->toISOString(),
        ];
    }
}
