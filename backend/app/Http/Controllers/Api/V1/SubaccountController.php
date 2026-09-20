<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\SubaccountResource;
use App\Models\Subaccount;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class SubaccountController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $subaccounts = Subaccount::where('merchant_id', $this->merchant($request)->id)
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return SubaccountResource::collection($subaccounts);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
        ]);

        $subaccount = Subaccount::create([
            'merchant_id' => $merchant->id,
            'public_id' => 'sub_'.Str::lower(Str::random(3)),
            'name' => $data['name'],
            'email' => $data['email'],
            'status' => 'pending',
        ]);
        $this->audit($request, 'subaccount_created', $subaccount->public_id);

        return response()->json(['data' => new SubaccountResource($subaccount)], 201);
    }
}
