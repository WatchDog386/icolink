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
            ->where('livemode', $this->livemode($request))
            ->latest()
            ->paginate($this->perPage($request));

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
            'description' => ['nullable', 'string', 'max:1000'],
            'amount' => ['required', 'integer', 'min:100'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'expires' => ['nullable', 'date'],
        ]);

        $link = PaymentLink::create([
            'merchant_id' => $merchant->id,
            // A link takes the money of the mode it was made in.
            'livemode' => $this->livemode($request),
            'public_id' => 'lnk_'.Str::lower(Str::random(10)),
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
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
            ->where('public_id', $id)
            ->firstOrFail();

        return new PaymentLinkResource($link);
    }
}
