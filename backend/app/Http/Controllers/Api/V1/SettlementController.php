<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\SettlementResource;
use App\Models\PayoutAccount;
use App\Models\Settlement;
use App\Services\SettlementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SettlementController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        // Only live money is settled; test mode has no settlements.
        $settlements = Settlement::with('payoutAccount')->where('merchant_id', $this->merchant($request)->id)
            ->when(! $this->livemode($request), fn ($q) => $q->whereRaw('1 = 0'))
            ->latest('period')
            ->paginate($this->perPage($request));

        return SettlementResource::collection($settlements);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id): SettlementResource
    {
        $settlement = Settlement::with('payoutAccount')->where('merchant_id', $this->merchant($request)->id)
            ->where('public_id', $id)
            ->firstOrFail();

        return new SettlementResource($settlement);
    }

    /**
     * Withdraw from the live balance to the primary payout account now,
     * instead of waiting for the next settlement.
     */
    public function withdraw(Request $request, SettlementService $settlements): JsonResponse
    {
        $this->ensureLiveMoneyAllowed($request);
        abort_unless($this->livemode($request), 422, 'Withdrawals move live money. Switch to live mode to withdraw.');

        $data = $request->validate([
            'amount' => ['required', 'integer', 'min:100'],
            'currency' => ['sometimes', 'string', 'size:3'],
            // One of the business's payout accounts; the primary if left out.
            'payout_account' => ['sometimes', 'string'],
        ]);

        $merchant = $this->merchant($request);
        $account = null;
        if (isset($data['payout_account'])) {
            $account = PayoutAccount::where('merchant_id', $merchant->id)->where('public_id', $data['payout_account'])->first();
            abort_if($account === null, 422, 'Choose one of your payout accounts.');
        }

        $settlement = $settlements->withdraw($merchant, $data['amount'], strtoupper($data['currency'] ?? 'KES'), $account);
        $this->audit($request, 'withdrawal_requested', $settlement->public_id);

        return response()->json(['data' => new SettlementResource($settlement->load('payoutAccount'))], 201);
    }
}
