<?php

namespace App\Http\Resources\Api\V1;

use App\Models\TransferRecipient;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin TransferRecipient
 */
class TransferRecipientResource extends JsonResource
{
    /**
     * The shape the dashboard's recipients list reads.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->public_id,
            'name' => $this->name,
            'type' => $this->type,
            'account' => $this->account,
            'bank' => $this->bank,
            'created' => $this->created_at?->toDateString(),
        ];
    }
}
