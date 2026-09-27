<?php

namespace App\Http\Resources\Api\V1;

use App\Models\PayoutAccount;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin PayoutAccount
 */
class PayoutAccountResource extends JsonResource
{
    /**
     * The shape the dashboard's payout accounts list reads.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->public_id,
            'kind' => $this->kind,
            'provider' => $this->provider,
            'name' => $this->account_name,
            'number' => $this->account_number,
            'branch' => $this->branch,
            'currency' => $this->currency,
            'primary' => (bool) $this->is_primary,
        ];
    }
}
