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
            'recipient' => $this->whenLoaded('recipient', fn () => $this->recipient ? new TransferRecipientResource($this->recipient) : null),
            'reason' => $this->reason,
            'status' => $this->status,
            'failure_reason' => $this->failure_reason,
            'reference' => $this->provider_reference,
            // Waiting for an operator to send it by hand (bank transfers).
            'awaiting_operator' => (bool) $this->awaiting_operator,
            'livemode' => (bool) $this->livemode,
            'requested' => $this->created_at?->toDateString(),
            'created_at' => $this->created_at?->toISOString(),
            'settled_at' => $this->settled_at?->toISOString(),
        ];
    }
}
