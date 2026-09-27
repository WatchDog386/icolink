<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SubscriptionResource extends JsonResource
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
            'customer' => $this->customer?->email,
            'plan' => $this->plan?->name,
            'status' => $this->status,
            'currentPeriodEnd' => $this->current_period_end?->toDateString(),
            'cancelAt' => $this->cancel_at?->toDateString(),
            'amount' => $this->plan?->amount,
            'currency' => $this->plan?->currency,
            'created' => $this->created_at?->toDateString(),
        ];
    }
}
