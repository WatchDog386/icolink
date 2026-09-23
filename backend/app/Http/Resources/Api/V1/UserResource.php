<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'two_factor_enabled' => (bool) $this->two_factor_enabled,
            // Lets the dashboard show the operator console link. The API
            // gates on the column itself, never on this field.
            'is_platform_admin' => (bool) $this->is_platform_admin,
            'merchant' => new MerchantResource($this->whenLoaded('merchant')),
        ];
    }
}
