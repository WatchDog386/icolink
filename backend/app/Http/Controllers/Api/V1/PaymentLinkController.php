<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\PaymentLinkResource;
use App\Models\PaymentLink;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class PaymentLinkController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $links = PaymentLink::where('merchant_id', $this->merchant($request)->id)
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return PaymentLinkResource::collection($links);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'integer', 'min:100'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'expires' => ['nullable', 'date'],
        ]);

        $link = PaymentLink::create([
            'merchant_id' => $merchant->id,
            'public_id' => 'lnk_'.Str::lower(Str::random(6)),
            'title' => $data['title'],
            'amount' => $data['amount'],
            'currency' => $data['currency'] ?? 'KES',
            'status' => 'active',
            'expires_at' => $data['expires'] ?? null,
        ]);
        $this->audit($request, 'payment_link_created', $link->public_id);

        return response()->json(['data' => new PaymentLinkResource($link)], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id): PaymentLinkResource
    {
        $link = PaymentLink::where('merchant_id', $this->merchant($request)->id)
            ->where(fn ($q) => $q->where('public_id', $id)->orWhere('id', $id))
            ->firstOrFail();

        return new PaymentLinkResource($link);
    }
}
