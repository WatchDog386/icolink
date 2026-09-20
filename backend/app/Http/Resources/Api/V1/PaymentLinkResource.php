<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentLinkResource extends JsonResource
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
            'title' => $this->title,
            'amount' => $this->amount,
            'currency' => $this->currency,
            'uses' => $this->uses,
            'status' => $this->status,
            'expires' => $this->expires_at?->toDateString(),
            'url' => url('/pay/'.$this->public_id),
        ];
    }
}
