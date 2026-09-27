<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PlanResource extends JsonResource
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
            'name' => $this->name,
            'amount' => $this->amount,
            'currency' => $this->currency,
            'interval' => $this->interval,
            'status' => $this->status,
            'subscribers' => $this->subscribers_count,
            'created' => $this->created_at?->toDateString(),
        ];
    }
}
