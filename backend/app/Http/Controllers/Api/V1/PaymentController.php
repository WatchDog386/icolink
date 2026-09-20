<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\PaymentResource;
use App\Models\Payment;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PaymentController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $merchant = $this->merchant($request);

        $payments = Payment::where('merchant_id', $merchant->id)
            ->when($request->string('status')->toString(), fn ($q, $status) => $q->where('status', strtolower($status)))
            ->when($request->string('provider')->toString(), fn ($q, $provider) => $q->where('provider', strtolower($provider)))
            ->when($request->string('search')->toString(), fn ($q, $search) => $q->where(
                fn ($q) => $q->where('reference', 'like', "%{$search}%")->orWhereHas(
                    'customer', fn ($q) => $q->where('email', 'like', "%{$search}%")
                )
            ))
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return PaymentResource::collection($payments);
    }

    /**
     * Initialize a payment. Requires an Idempotency-Key header.
     */
    public function store(Request $request, PaymentService $service): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'amount' => ['required', 'integer', 'min:100'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'email' => ['sometimes', 'email', 'max:255'],
            'phone' => ['sometimes', 'string', 'max:20'],
            'reference' => ['sometimes', 'string', 'max:64'],
            'payment_method' => ['sometimes', 'string', 'in:mpesa,airtel,card'],
            'callback_url' => ['sometimes', 'url', 'max:2048'],
        ]);

        $idempotencyKey = $request->header('Idempotency-Key');

        if (! $idempotencyKey) {
            return response()->json(['message' => 'Idempotency-Key header is required.'], 422);
        }

        $result = $service->initialize($merchant, $data, $idempotencyKey);
        $this->audit($request, 'payment_initialized', $result['payment']->reference);

        return response()->json([
            'status' => true,
            'message' => $result['replayed'] ? 'Duplicate key — returning the original payment.' : 'Payment initialized.',
            'data' => new PaymentResource($result['payment']),
        ], $result['replayed'] ? 200 : 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id): PaymentResource
    {
        $merchant = $this->merchant($request);

        $payment = Payment::where('merchant_id', $merchant->id)
            ->where(fn ($q) => $q->where('reference', $id)->orWhere('id', $id))
            ->firstOrFail();

        return new PaymentResource($payment);
    }

    /**
     * Verify a payment against the ledger and provider state.
     */
    public function verify(Request $request, string $id): JsonResponse
    {
        $merchant = $this->merchant($request);

        $payment = Payment::where('merchant_id', $merchant->id)
            ->where(fn ($q) => $q->where('reference', $id)->orWhere('id', $id))
            ->firstOrFail();

        return response()->json([
            'status' => true,
            'data' => new PaymentResource($payment),
        ]);
    }
}
