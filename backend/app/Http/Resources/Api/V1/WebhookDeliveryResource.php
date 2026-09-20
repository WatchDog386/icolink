<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WebhookDeliveryResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->event_id,
            'event' => $this->event,
            'url' => $this->endpoint?->url,
            'code' => $this->response_code,
            'attempts' => $this->attempts,
            'status' => $this->status,
            'at' => $this->created_at?->format('H:i:s'),
        ];
    }
}
