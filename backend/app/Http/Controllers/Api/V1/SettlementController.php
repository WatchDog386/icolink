<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\SettlementResource;
use App\Models\Settlement;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SettlementController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $settlements = Settlement::where('merchant_id', $this->merchant($request)->id)
            ->latest('period')
            ->paginate($request->integer('per_page', 15));

        return SettlementResource::collection($settlements);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id): SettlementResource
    {
        $settlement = Settlement::where('merchant_id', $this->merchant($request)->id)
            ->where(fn ($q) => $q->where('public_id', $id)->orWhere('id', $id))
            ->firstOrFail();

        return new SettlementResource($settlement);
    }
}
