<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CustomerResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->public_id ?? 'cus_'.$this->id,
            'email' => $this->email,
            'phone' => $this->phone,
            'first_seen' => $this->first_seen?->toDateString(),
            'payments' => $this->payments_count,
            'spend' => $this->lifetime_spend,
        ];
    }
}
