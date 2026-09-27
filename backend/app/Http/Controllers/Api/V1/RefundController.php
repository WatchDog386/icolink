<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\RefundResource;
use App\Models\Payment;
use App\Models\Refund;
use App\Services\RefundService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Refunds. RefundService checks what's refundable and what the balance
 * covers, takes the money and sends it back to the customer.
 */
class RefundController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $refunds = Refund::with('payment.customer')
            ->where('merchant_id', $this->merchant($request)->id)
            ->where('livemode', $this->livemode($request))
            ->latest()
            ->paginate($this->perPage($request));

        return RefundResource::collection($refunds);
    }

    /**
     * Refund a payment in full, or part of it.
     */
    public function store(Request $request, RefundService $refunds): JsonResponse
    {
        $merchant = $this->merchant($request);
        $this->ensureLiveMoneyAllowed($request);

        $data = $request->validate([
            'payment' => ['required', 'string'],
            'amount' => ['required_if:type,partial,PARTIAL', 'nullable', 'integer', 'min:100'],
            'type' => ['sometimes', 'string', 'in:full,partial,FULL,PARTIAL'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $payment = Payment::with('merchant')
            ->where('merchant_id', $merchant->id)
            ->where('livemode', $this->livemode($request))
            ->where('reference', $data['payment'])
            ->firstOrFail();

        // A full refund returns whatever is left of the payment.
        $amount = strtolower($data['type'] ?? 'full') === 'full'
            ? $refunds->refundable($payment)
            : (int) $data['amount'];

        $refund = $refunds->create($payment, $amount, $data['reason'] ?? null, $request->user());
        $this->audit($request, 'refund_created', $refund->public_id);

        return response()->json(['data' => new RefundResource($refund->load('payment.customer'))], 201);
    }
}
