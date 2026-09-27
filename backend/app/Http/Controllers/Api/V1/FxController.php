<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\FxRateResource;
use App\Models\FxRate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class FxController extends Controller
{
    /**
     * Live FX board (mid-market + 0.5%). The same for every merchant, so it is
     * cached once for all of them; saving a rate clears it (FxRate::booted).
     */
    public function index(Request $request): JsonResponse
    {
        return response()->json([
            'data' => Cache::remember(FxRate::CACHE_KEY, FxRate::CACHE_TTL, fn (): array => FxRateResource::collection(
                FxRate::orderBy('pair')->get(),
            )->resolve()),
        ]);
    }
}
