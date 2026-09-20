<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReportResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => 'exp_'.$this->id,
            'kind' => $this->kind,
            'format' => $this->format,
            'status' => $this->status,
            'filename' => $this->filename,
        ];
    }
}
