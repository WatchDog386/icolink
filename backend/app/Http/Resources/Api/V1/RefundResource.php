<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RefundResource extends JsonResource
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
            'payment' => $this->payment?->reference,
            'amount' => $this->amount,
            'currency' => $this->currency,
            'type' => $this->type,
            'status' => $this->status,
            'failure_reason' => $this->failure_reason,
            'awaiting_operator' => (bool) $this->awaiting_operator,
            'livemode' => (bool) $this->livemode,
            'completed_at' => $this->completed_at?->toISOString(),
            'created' => $this->created_at?->toDateString(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
            'reason' => $this->reason,
            // From the refunded payment.
            'transaction_amount' => $this->payment?->amount,
            'channel' => $this->payment?->provider,
            'customer' => $this->payment?->customer?->email,
        ];
    }
}
