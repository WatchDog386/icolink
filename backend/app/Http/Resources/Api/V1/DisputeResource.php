<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DisputeResource extends JsonResource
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
            'customer' => $this->customer_email,
            'amount' => $this->amount,
            'currency' => $this->currency,
            'status' => $this->status,
            'reason' => $this->reason,
            'created' => $this->created_at?->toDateString(),
            'respond_by' => $this->respond_by?->toDateString(),
            'evidence' => $this->evidence,
            'responded_at' => $this->responded_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
