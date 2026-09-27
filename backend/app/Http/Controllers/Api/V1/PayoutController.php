<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\PayoutResource;
use App\Models\Payout;
use App\Models\TransferRecipient;
use App\Services\TransferService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Transfers (the API's payouts): money a business sends from its balance
 * to one of its recipients. TransferService checks the balance, takes the
 * money and sends it.
 */
class PayoutController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $payouts = Payout::with('recipient')
            ->where('merchant_id', $this->merchant($request)->id)
            ->where('livemode', $this->livemode($request))
            ->when($request->string('status')->toString(), fn ($q, $status) => $q->where('status', strtolower($status)))
            ->latest()
            ->paginate($this->perPage($request));

        return PayoutResource::collection($payouts);
    }

    /**
     * Send money from the balance to a recipient.
     */
    public function store(Request $request, TransferService $transfers): JsonResponse
    {
        $merchant = $this->merchant($request);
        $this->ensureLiveMoneyAllowed($request);

        $data = $request->validate([
            'recipient' => ['required', 'string'],
            'amount' => ['required', 'integer', 'min:100'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $recipient = TransferRecipient::where('merchant_id', $merchant->id)
            ->where('public_id', $data['recipient'])
            ->first();
        abort_if($recipient === null, 422, 'Choose one of your saved recipients.');

        $payout = $transfers->create(
            $merchant,
            $recipient,
            $data['amount'],
            strtoupper($data['currency'] ?? 'KES'),
            $data['reason'] ?? null,
            $this->livemode($request),
            $request->user(),
        );
        $this->audit($request, 'transfer_created', $payout->public_id);

        return response()->json(['data' => new PayoutResource($payout->load('recipient'))], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id): PayoutResource
    {
        $payout = Payout::with('recipient')
            ->where('merchant_id', $this->merchant($request)->id)
            ->where('livemode', $this->livemode($request))
            ->where('public_id', $id)
            ->firstOrFail();

        return new PayoutResource($payout);
    }
}
