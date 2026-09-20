<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\RefundResource;
use App\Models\Payment;
use App\Models\Refund;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class RefundController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $refunds = Refund::with('payment')
            ->where('merchant_id', $this->merchant($request)->id)
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return RefundResource::collection($refunds);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'payment' => ['required', 'string'],
            'amount' => ['required', 'integer', 'min:100'],
            'type' => ['sometimes', 'string', 'in:full,partial,FULL,PARTIAL'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $payment = Payment::where('merchant_id', $merchant->id)
            ->where('reference', $data['payment'])
            ->firstOrFail();

        $type = strtolower($data['type'] ?? 'full');
        $amount = $type === 'full' ? $payment->amount : $data['amount'];

        abort_if($amount > $payment->amount, 422, 'Refund exceeds the payment amount.');

        $refund = Refund::create([
            'merchant_id' => $merchant->id,
            'payment_id' => $payment->id,
            'public_id' => 'rfd_'.Str::upper(Str::random(4)),
            'amount' => $amount,
            'currency' => $payment->currency,
            'type' => strtoupper($type),
            'status' => 'processing',
            'reason' => $data['reason'] ?? null,
        ]);
        $this->audit($request, 'refund_queued', $refund->public_id);

        return response()->json(['data' => new RefundResource($refund->load('payment'))], 201);
    }
}
