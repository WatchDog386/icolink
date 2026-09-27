<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AuditLogResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => 'aud_'.$this->id,
            'actor' => $this->actor,
            'action' => $this->action,
            'resource' => $this->resource,
            'ip' => $this->ip,
            'at' => $this->created_at?->format('Y-m-d H:i'),
            'created_at' => $this->created_at?->toISOString(),
            'user_agent' => $this->user_agent,
        ];
    }
}
