<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SubscriberResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => 'sub_'.$this->id,
            'customer' => $this->customer_email,
            'email' => $this->customer_email,
            'plan' => $this->plan?->name ?? $this->plan_name,
            'status' => $this->status,
            'nextBilling' => $this->next_billing?->toDateString(),
            'since' => $this->created_at?->toDateString(),
        ];
    }
}
