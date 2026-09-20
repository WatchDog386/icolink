<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ComplianceProfileResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => 'prof_'.$this->id,
            'country' => $this->country,
            'industry' => $this->industry,
            'category' => $this->category,
            'tradingName' => $this->trading_name,
            'size' => $this->size,
            'annualVolume' => $this->annual_volume,
            'description' => $this->description,
            'businessType' => $this->business_type,
            'status' => $this->status,
            'submitted_at' => $this->submitted_at?->toISOString(),
        ];
    }
}
