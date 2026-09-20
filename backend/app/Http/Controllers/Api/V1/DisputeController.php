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
        $disputes = Dispute::with('payment')
            ->where('merchant_id', $this->merchant($request)->id)
            ->latest()
            ->paginate($request->integer('per_page', 15));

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
            ->where('reference', $data['payment'])
            ->first();

        $dispute = Dispute::create([
            'merchant_id' => $merchant->id,
            'payment_id' => $payment?->id,
            'public_id' => 'dsp_'.Str::upper(Str::random(3)),
            'customer_email' => $data['customer'],
            'amount' => $data['amount'],
            'status' => 'needs_response',
            'reason' => $data['reason'],
            'respond_by' => now()->addDays(7)->toDateString(),
        ]);
        $this->audit($request, 'dispute_recorded', $dispute->public_id);

        return response()->json(['data' => new DisputeResource($dispute->load('payment'))], 201);
    }
}
