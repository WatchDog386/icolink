<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\ComplianceProfileResource;
use App\Models\ComplianceProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ComplianceController extends Controller
{
    use ResolvesMerchant;

    /**
     * Show the merchant compliance profile (all five wizard steps).
     */
    public function show(Request $request): ComplianceProfileResource
    {
        $profile = ComplianceProfile::firstOrCreate(
            ['merchant_id' => $this->merchant($request)->id],
            ['status' => 'draft']
        );

        return new ComplianceProfileResource($profile);
    }

    /**
     * Save one wizard step of the compliance profile.
     */
    public function update(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'country' => ['sometimes', 'string', 'size:2'],
            'industry' => ['sometimes', 'string', 'max:64'],
            'category' => ['sometimes', 'string', 'max:255'],
            'trading_name' => ['sometimes', 'string', 'max:255'],
            'size' => ['sometimes', 'string', 'max:16'],
            'annual_volume' => ['sometimes', 'string', 'max:64'],
            'description' => ['sometimes', 'string'],
            'business_type' => ['sometimes', 'string', 'max:64'],
            'contact_name' => ['sometimes', 'string', 'max:255'],
            'contact_email' => ['sometimes', 'email', 'max:255'],
            'contact_phone' => ['sometimes', 'string', 'max:20'],
            'address' => ['sometimes', 'string'],
            'website' => ['sometimes', 'nullable', 'string', 'max:255'],
            'owner_name' => ['sometimes', 'string', 'max:255'],
            'owner_id_type' => ['sometimes', 'string', 'max:64'],
            'owner_id_number' => ['sometimes', 'string', 'max:64'],
            'owner_dob' => ['sometimes', 'string', 'max:16'],
            'owner_nationality' => ['sometimes', 'string', 'max:64'],
            'ownership_percent' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'bank_name' => ['sometimes', 'string', 'max:255'],
            'account_name' => ['sometimes', 'string', 'max:255'],
            'account_number' => ['sometimes', 'string', 'max:64'],
            'branch_code' => ['sometimes', 'string', 'max:64'],
            'account_type' => ['sometimes', 'string', 'max:64'],
            'terms_accepted' => ['sometimes', 'boolean'],
            'privacy_accepted' => ['sometimes', 'boolean'],
            'aml_acknowledged' => ['sometimes', 'boolean'],
            'data_processing_accepted' => ['sometimes', 'boolean'],
        ]);

        $profile = ComplianceProfile::firstOrCreate(
            ['merchant_id' => $merchant->id],
            ['status' => 'draft']
        );
        $profile->update($data);

        return response()->json(['data' => new ComplianceProfileResource($profile->fresh())]);
    }

    /**
     * Submit the profile for KYC review.
     */
    public function submit(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $profile = ComplianceProfile::where('merchant_id', $merchant->id)->firstOrFail();

        $missing = collect(['country', 'industry', 'category', 'trading_name', 'contact_email'])
            ->filter(fn (string $field): bool => empty($profile->{$field}))
            ->values();

        if ($missing->isNotEmpty()) {
            return response()->json([
                'message' => 'Profile incomplete.',
                'missing' => $missing,
            ], 422);
        }

        $profile->update(['status' => 'in_review', 'submitted_at' => now()]);
        $merchant->update(['status' => 'in_review']);
        $this->audit($request, 'compliance_submitted', 'compliance-profile');

        return response()->json(['data' => new ComplianceProfileResource($profile->fresh())]);
    }
}
