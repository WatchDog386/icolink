<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\PlanResource;
use App\Models\Plan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class PlanController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $plans = Plan::where('merchant_id', $this->merchant($request)->id)
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return PlanResource::collection($plans);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'integer', 'min:100'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'interval' => ['required', 'string', 'in:monthly,quarterly,yearly'],
        ]);

        $plan = Plan::create([
            'merchant_id' => $merchant->id,
            'public_id' => 'plan_'.Str::lower(Str::random(3)),
            'name' => $data['name'],
            'amount' => $data['amount'],
            'currency' => $data['currency'] ?? 'KES',
            'interval' => $data['interval'],
            'status' => 'active',
        ]);
        $this->audit($request, 'plan_created', $plan->public_id);

        return response()->json(['data' => new PlanResource($plan)], 201);
    }
}
