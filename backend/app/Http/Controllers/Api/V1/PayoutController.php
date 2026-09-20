<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\PayoutResource;
use App\Models\Payout;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class PayoutController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $payouts = Payout::where('merchant_id', $this->merchant($request)->id)
            ->when($request->string('status')->toString(), fn ($q, $status) => $q->where('status', strtolower($status)))
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return PayoutResource::collection($payouts);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'amount' => ['required', 'integer', 'min:100'],
            'channel' => ['required', 'string', 'max:64'],
            'currency' => ['sometimes', 'string', 'size:3'],
        ]);

        $payout = Payout::create([
            'merchant_id' => $merchant->id,
            'requested_by' => $request->user()?->id,
            'public_id' => 'po_'.Str::upper(Str::random(6)),
            'amount' => $data['amount'],
            'currency' => $data['currency'] ?? 'KES',
            'channel' => $data['channel'],
            'status' => 'requested',
        ]);
        $this->audit($request, 'payout_requested', $payout->public_id);

        return response()->json(['data' => new PayoutResource($payout)], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id): PayoutResource
    {
        $payout = Payout::where('merchant_id', $this->merchant($request)->id)
            ->where(fn ($q) => $q->where('public_id', $id)->orWhere('id', $id))
            ->firstOrFail();

        return new PayoutResource($payout);
    }
}
