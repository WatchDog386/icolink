<?php

namespace App\Http\Resources\Api\V1;

use App\Models\ComplianceDocument;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ComplianceDocument
 */
class ComplianceDocumentResource extends JsonResource
{
    /**
     * An uploaded file's details. The file itself is fetched separately, with
     * the owner's or an operator's token; there is no public URL.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'label' => $this->label(),
            'person_id' => $this->compliance_person_id,
            'name' => $this->original_name,
            'mime_type' => $this->mime_type,
            'size' => $this->size,
            'uploaded_at' => $this->created_at?->toISOString(),
        ];
    }
}
