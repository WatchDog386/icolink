<?php

namespace App\Http\Resources\Api\V1;

use App\Models\CompliancePerson;
use App\Models\ComplianceProfile;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ComplianceProfile
 */
class ComplianceProfileResource extends JsonResource
{
    /**
     * Every answer on the compliance form, the people and documents attached
     * to it, and where the application stands.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $merchant = $this->merchant;

        return [
            'id' => 'prof_'.$this->id,
            // draft → in_review → approved, or rejected and back to editable.
            'status' => $this->status,
            'submitted_at' => $this->submitted_at?->toISOString(),
            'editable' => $this->isEditable(),
            'merchant_status' => $merchant?->status,
            // Why operations declined the last submission, shown to the owner.
            'review_notes' => $this->status === 'rejected' ? $merchant?->review_notes : null,
            // Whether each person's ID copies must be uploaded to submit.
            'id_copies_required' => CompliancePerson::idCopiesRequired(),

            'country' => $this->country,
            'industry' => $this->industry,
            'category' => $this->category,
            'trading_name' => $this->trading_name,
            'legal_name' => $this->legal_name,
            'size' => $this->size,
            'annual_volume' => $this->annual_volume,
            'description' => $this->description,
            'business_type' => $this->business_type,
            'registration_type' => $this->registration_type,
            'registration_number' => $this->registration_number,
            'registration_date' => $this->registration_date?->toDateString(),
            'tax_pin' => $this->tax_pin,
            'vat_number' => $this->vat_number,

            'contact_name' => $this->contact_name,
            'contact_email' => $this->contact_email,
            'contact_phone' => $this->contact_phone,
            'support_email' => $this->support_email,
            'dispute_email' => $this->dispute_email,
            'address' => $this->address,
            'city' => $this->city,
            'county' => $this->county,
            'postal_code' => $this->postal_code,
            'registered_address_same' => $this->registered_address_same,
            'registered_address' => $this->registered_address,
            'website' => $this->website,
            'twitter' => $this->twitter,
            'facebook' => $this->facebook,
            'instagram' => $this->instagram,

            'settlement_method' => $this->settlement_method,
            'settlement_currency' => $this->settlement_currency,
            'bank_name' => $this->bank_name,
            'account_name' => $this->account_name,
            'account_number' => $this->account_number,
            'branch_code' => $this->branch_code,
            'account_type' => $this->account_type,
            'mpesa_number' => $this->mpesa_number,

            'terms_accepted' => (bool) $this->terms_accepted,
            'privacy_accepted' => (bool) $this->privacy_accepted,
            'aml_acknowledged' => (bool) $this->aml_acknowledged,
            'data_processing_accepted' => (bool) $this->data_processing_accepted,
            'signatory_name' => $this->signatory_name,
            'signatory_title' => $this->signatory_title,

            'people' => CompliancePersonResource::collection($this->whenLoaded('people')),
            // The business's own documents; each person's ID sits on the person.
            'documents' => ComplianceDocumentResource::collection(
                $this->whenLoaded('documents', fn () => $this->documents->whereNull('compliance_person_id')->values()),
            ),
        ];
    }
}
