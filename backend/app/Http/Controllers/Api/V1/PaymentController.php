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
use Illuminate\Support\Str;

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
            ->where('livemode', $this->livemode($request))
            ->when($request->string('status')->toString(), fn ($q, $status) => $q->where('status', strtolower($status)))
            ->when($request->string('provider')->toString(), fn ($q, $provider) => $q->where('provider', strtolower($provider)))
            ->when($request->string('currency')->toString(), fn ($q, $currency) => $q->where('currency', strtoupper($currency)))
            ->when($request->date('from'), fn ($q, $from) => $q->where('created_at', '>=', $from))
            ->when($request->date('to'), fn ($q, $to) => $q->where('created_at', '<=', $to))
            ->when($request->string('search')->toString(), fn ($q, $search) => $q->where(
                fn ($q) => $q->where('reference', 'like', "%{$search}%")->orWhereHas(
                    'customer', fn ($q) => $q->where('email', 'like', "%{$search}%")
                )
            ))
            ->latest()
            ->paginate($this->perPage($request));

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

        $this->ensureLiveMoneyAllowed($request);

        $result = $service->initialize($merchant, $data, $idempotencyKey, $this->livemode($request));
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
        $payment = $this->find($request, $id);

        return new PaymentResource($payment);
    }

    /**
     * Verify a payment against the ledger and provider state.
     */
    public function verify(Request $request, string $id): JsonResponse
    {
        $payment = $this->find($request, $id);

        return response()->json([
            'status' => true,
            'data' => new PaymentResource($payment),
        ]);
    }

    /**
     * Test mode only: finish a pending test payment as if the customer had
     * paid (or declined), as Paystack's test cards do. It takes the same path
     * a provider callback takes, so balances and webhooks behave as in live.
     */
    public function simulate(Request $request, string $id, PaymentService $service): PaymentResource
    {
        $payment = $this->find($request, $id);
        abort_if($payment->livemode, 403, 'Only test-mode payments can be simulated.');

        $data = $request->validate([
            'outcome' => ['required', 'in:success,failed'],
        ]);

        abort_unless(
            $service->resolve($payment, $data['outcome'], ['receipt' => $data['outcome'] === 'success' ? 'TEST'.strtoupper(Str::random(7)) : null, 'simulated' => true]),
            409,
            'This payment has already been completed.',
        );
        $this->audit($request, 'payment_simulated', $payment->reference);

        return new PaymentResource($payment->fresh());
    }

    /** A payment of this merchant, in this mode, by reference or number. */
    private function find(Request $request, string $id): Payment
    {
        return Payment::where('merchant_id', $this->merchant($request)->id)
            ->where('livemode', $this->livemode($request))
            ->where(function ($q) use ($id): void {
                $number = Str::chopStart($id, 'pay_');
                $q->where('reference', $id)->when(ctype_digit($number), fn ($q) => $q->orWhere('id', (int) $number));
            })
            ->firstOrFail();
    }
}
