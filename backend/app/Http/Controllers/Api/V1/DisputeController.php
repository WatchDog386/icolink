<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\DisputeResource;
use App\Models\Dispute;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class DisputeController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $live = $this->livemode($request);

        // A dispute follows its payment's mode; one recorded without a
        // payment is about live money.
        $disputes = Dispute::with('payment')
            ->where('merchant_id', $this->merchant($request)->id)
            ->where(fn ($q) => $q->whereHas('payment', fn ($p) => $p->where('livemode', $live))
                ->when($live, fn ($q) => $q->orWhereNull('payment_id')))
            ->latest()
            ->paginate($this->perPage($request));

        return DisputeResource::collection($disputes);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'payment' => ['required', 'string'],
            'customer' => ['required', 'email', 'max:255'],
            'amount' => ['required', 'integer', 'min:100'],
            'reason' => ['required', 'string', 'max:255'],
        ]);

        $payment = Payment::where('merchant_id', $merchant->id)
            ->where('livemode', $this->livemode($request))
            ->where('reference', $data['payment'])
            ->first();

        $dispute = Dispute::create([
            'merchant_id' => $merchant->id,
            'payment_id' => $payment?->id,
            'public_id' => 'dsp_'.Str::lower(Str::random(12)),
            'customer_email' => $data['customer'],
            'amount' => $data['amount'],
            'status' => 'needs_response',
            'reason' => $data['reason'],
            'respond_by' => now()->addDays(7)->toDateString(),
        ]);
        $this->audit($request, 'dispute_recorded', $dispute->public_id);

        return response()->json(['data' => new DisputeResource($dispute->load('payment'))], 201);
    }

    /**
     * Answer a dispute that is waiting on the merchant: accept it (the
     * customer is refunded and the dispute closes against the merchant), or
     * decline it with evidence for the customer's bank to review.
     */
    public function respond(Request $request, string $id): JsonResponse
    {
        $merchant = $this->merchant($request);

        $dispute = Dispute::with('payment')
            ->where('merchant_id', $merchant->id)
            ->where(fn ($q) => $q->where('public_id', $id)->orWhere('id', $id))
            ->firstOrFail();

        if ($dispute->status !== 'needs_response') {
            return response()->json(['message' => 'This dispute has already been answered.'], 409);
        }

        $data = $request->validate([
            'action' => ['required', 'string', 'in:accept,decline'],
            'evidence' => ['required_if:action,decline', 'nullable', 'string', 'min:10', 'max:5000'],
        ]);

        $dispute->update([
            'status' => $data['action'] === 'accept' ? 'lost' : 'under_review',
            'evidence' => $data['evidence'] ?? null,
            'responded_at' => now(),
        ]);
        $this->audit($request, $data['action'] === 'accept' ? 'dispute_accepted' : 'dispute_declined', $dispute->public_id);

        return response()->json(['data' => new DisputeResource($dispute->fresh('payment'))]);
    }
}
