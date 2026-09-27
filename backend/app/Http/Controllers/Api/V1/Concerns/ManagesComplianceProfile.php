<?php

namespace App\Http\Controllers\Api\V1\Concerns;

use App\Http\Resources\Api\V1\ComplianceProfileResource;
use App\Models\ComplianceProfile;
use App\Models\Merchant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Shared by the compliance controllers: only the business owner (role
 * "admin") may see or change the application, which holds ID numbers,
 * ID copies and the settlement account. Team members never reach it.
 */
trait ManagesComplianceProfile
{
    use ResolvesMerchant;

    protected function complianceProfile(Merchant $merchant): ComplianceProfile
    {
        return ComplianceProfile::with('merchant')->firstOrCreate(
            ['merchant_id' => $merchant->id],
            ['status' => 'draft', 'country' => $merchant->country, 'trading_name' => $merchant->trading_name],
        );
    }

    protected function authorizeOwner(Request $request): void
    {
        abort_unless(
            $request->user()?->role === 'admin',
            403,
            'Only the business owner can view or change compliance details.',
        );
    }

    /** Why a locked application can't be changed. */
    protected function lockedResponse(Merchant $merchant): JsonResponse
    {
        return response()->json([
            'message' => $merchant->status === 'active'
                ? 'Your business is live. Contact support to change these details.'
                : 'Your details are being reviewed and can\'t be changed right now.',
        ], 409);
    }

    /** The whole application, as every compliance endpoint answers. */
    protected function profileResponse(ComplianceProfile $profile, int $status = 200): JsonResponse
    {
        $profile = $profile->fresh(['merchant', 'people.documents', 'documents']);

        return response()->json(['data' => new ComplianceProfileResource($profile)], $status);
    }
}
