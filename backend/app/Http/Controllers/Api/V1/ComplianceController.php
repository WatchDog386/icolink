<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ManagesComplianceProfile;
use App\Http\Controllers\Controller;
use App\Models\ComplianceProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * The activation application a business owner fills in before going live,
 * modelled on Paystack's compliance form. People and documents have their
 * own controllers; this one owns the answers and submission.
 */
class ComplianceController extends Controller
{
    use ManagesComplianceProfile;

    /** Individual (A…) and company (P…) KRA PINs: a letter, nine digits, a letter. */
    private const KRA_PIN = '/^[A-Z]\d{9}[A-Z]$/i';

    /**
     * Show the compliance profile, with its people and documents.
     */
    public function show(Request $request): JsonResponse
    {
        $this->authorizeOwner($request);

        // Always 200, even when this read created the draft.
        return $this->profileResponse($this->complianceProfile($this->merchant($request)));
    }

    /**
     * Save answers from one step of the form.
     */
    public function update(Request $request): JsonResponse
    {
        $this->authorizeOwner($request);
        $merchant = $this->merchant($request);
        $profile = $this->complianceProfile($merchant);

        if (! $profile->isEditable()) {
            return $this->lockedResponse($merchant);
        }

        $kenyan = strtoupper((string) ($request->input('country') ?? $profile->country)) === 'KE';

        $data = $request->validate([
            'country' => ['sometimes', 'string', 'size:2'],
            'industry' => ['sometimes', 'nullable', 'string', 'max:64'],
            'category' => ['sometimes', 'nullable', 'string', 'max:255'],
            'trading_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'legal_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'size' => ['sometimes', 'nullable', Rule::in(ComplianceProfile::SIZES)],
            'annual_volume' => ['sometimes', 'nullable', Rule::in(ComplianceProfile::ANNUAL_VOLUMES)],
            'description' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'business_type' => ['sometimes', 'nullable', Rule::in(ComplianceProfile::BUSINESS_TYPES)],
            'registration_type' => ['sometimes', 'nullable', Rule::in(ComplianceProfile::REGISTRATION_TYPES)],
            'registration_number' => ['sometimes', 'nullable', 'string', 'max:64'],
            'registration_date' => ['sometimes', 'nullable', 'date', 'before_or_equal:today'],
            'tax_pin' => ['sometimes', 'nullable', 'string', 'max:32', ...($kenyan ? ['regex:'.self::KRA_PIN] : [])],
            'vat_number' => ['sometimes', 'nullable', 'string', 'max:32'],
            'contact_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'contact_email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'contact_phone' => ['sometimes', 'nullable', 'string', 'max:20'],
            'support_email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'dispute_email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'address' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'city' => ['sometimes', 'nullable', 'string', 'max:100'],
            'county' => ['sometimes', 'nullable', 'string', 'max:100'],
            'postal_code' => ['sometimes', 'nullable', 'string', 'max:16'],
            'registered_address_same' => ['sometimes', 'nullable', 'boolean'],
            'registered_address' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'website' => ['sometimes', 'nullable', 'string', 'max:255'],
            'twitter' => ['sometimes', 'nullable', 'string', 'max:255'],
            'facebook' => ['sometimes', 'nullable', 'string', 'max:255'],
            'instagram' => ['sometimes', 'nullable', 'string', 'max:255'],
            'settlement_method' => ['sometimes', 'nullable', Rule::in(ComplianceProfile::SETTLEMENT_METHODS)],
            'settlement_currency' => ['sometimes', 'nullable', Rule::in(ComplianceProfile::SETTLEMENT_CURRENCIES)],
            'bank_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'account_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'account_number' => ['sometimes', 'nullable', 'string', 'max:64'],
            'branch_code' => ['sometimes', 'nullable', 'string', 'max:64'],
            'account_type' => ['sometimes', 'nullable', Rule::in(ComplianceProfile::ACCOUNT_TYPES)],
            'mpesa_number' => ['sometimes', 'nullable', 'string', 'max:20'],
            'terms_accepted' => ['sometimes', 'boolean'],
            'privacy_accepted' => ['sometimes', 'boolean'],
            'aml_acknowledged' => ['sometimes', 'boolean'],
            'data_processing_accepted' => ['sometimes', 'boolean'],
            'signatory_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'signatory_title' => ['sometimes', 'nullable', 'string', 'max:255'],
        ], [
            'tax_pin.regex' => 'Enter a valid KRA PIN, like P051234567X.',
        ]);

        if (isset($data['tax_pin'])) {
            $data['tax_pin'] = strtoupper($data['tax_pin']);
        }

        $profile->update($data);

        // Until it is live, the business goes by the name on its application.
        if (! empty($data['trading_name']) && $merchant->status !== 'active') {
            $merchant->update(['trading_name' => $data['trading_name']]);
        }

        return $this->profileResponse($profile);
    }

    /**
     * Submit the application for review.
     */
    public function submit(Request $request): JsonResponse
    {
        $this->authorizeOwner($request);
        $merchant = $this->merchant($request);
        $profile = $this->complianceProfile($merchant);

        if (! $profile->isEditable()) {
            return response()->json(['message' => 'This application has already been submitted.'], 409);
        }

        $missing = $profile->missingFields();
        if ($missing !== []) {
            return response()->json([
                'message' => 'Complete every section before submitting.',
                'missing' => $missing,
            ], 422);
        }

        $profile->update(['status' => 'in_review', 'submitted_at' => now()]);
        // "pending" is what the operator console reviews; a declined business
        // that resubmits goes back into that queue.
        $merchant->update(['status' => 'pending']);
        $this->audit($request, 'compliance_submitted', 'compliance-profile');

        return $this->profileResponse($profile);
    }
}
