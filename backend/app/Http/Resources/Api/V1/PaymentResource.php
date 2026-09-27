<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => 'pay_'.$this->id,
            'reference' => $this->reference,
            'provider_reference' => $this->provider_reference,
            'customer' => $this->customer?->email,
            'amount' => $this->amount,
            'fee_amount' => $this->fee_amount,
            'net_amount' => $this->net_amount,
            'currency' => $this->currency,
            'provider' => $this->provider,
            'status' => $this->status,
            'livemode' => (bool) $this->livemode,
            'receipt' => $this->meta['receipt'] ?? null,
            'checkout_url' => $this->checkout_url,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
