<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FxRateResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'pair' => $this->pair,
            'from' => $this->from,
            'to' => $this->to,
            'rate' => (float) $this->rate,
            'change' => (float) $this->change,
        ];
    }
}
