<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\MerchantResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    use ResolvesMerchant;

    /**
     * Show merchant business settings.
     */
    public function show(Request $request): MerchantResource
    {
        return new MerchantResource($this->merchant($request));
    }

    /**
     * Update merchant business settings.
     */
    public function update(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'trading_name' => ['sometimes', 'string', 'max:255'],
            'legal_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'email' => ['sometimes', 'email', 'max:255'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:20'],
        ]);

        $merchant->update($data);
        $this->audit($request, 'settings_updated', 'merchant');

        return response()->json(['data' => new MerchantResource($merchant->fresh())]);
    }
}
