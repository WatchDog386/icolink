<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ApiKeyResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => 'key_'.$this->id,
            'label' => $this->label,
            'prefix' => $this->prefix,
            'env' => $this->env,
            'status' => $this->status,
            'created' => $this->created_at?->toDateString(),
            'lastUsed' => $this->last_used_at?->diffForHumans() ?? 'Never',
        ];
    }
}
