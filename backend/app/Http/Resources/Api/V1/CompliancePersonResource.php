<?php

namespace App\Http\Resources\Api\V1;

use App\Models\CompliancePerson;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin CompliancePerson
 */
class CompliancePersonResource extends JsonResource
{
    /**
     * An owner, partner, director, shareholder or trustee, with their ID copy.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $idDocument = $this->idDocument();
        $idDocumentBack = $this->idDocumentBack();

        return [
            'id' => $this->id,
            'role' => $this->role,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'email' => $this->email,
            'phone' => $this->phone,
            'dob' => $this->dob?->toDateString(),
            'nationality' => $this->nationality,
            'id_type' => $this->id_type,
            'id_number' => $this->id_number,
            'kra_pin' => $this->kra_pin,
            'address' => $this->address,
            'ownership_percent' => $this->ownership_percent,
            'is_pep' => $this->is_pep,
            'id_document' => $idDocument === null ? null : new ComplianceDocumentResource($idDocument),
            'id_document_back' => $idDocumentBack === null ? null : new ComplianceDocumentResource($idDocumentBack),
            // Still needed before this person counts as complete.
            'missing' => $this->missingFields(),
        ];
    }
}
