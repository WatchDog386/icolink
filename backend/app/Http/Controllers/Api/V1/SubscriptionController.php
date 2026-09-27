<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\SubscriptionResource;
use App\Models\Customer;
use App\Models\Plan;
use App\Models\Subscription;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class SubscriptionController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $subscriptions = Subscription::with(['customer', 'plan'])
            ->where('merchant_id', $this->merchant($request)->id)
            ->latest()
            ->paginate($this->perPage($request));

        return SubscriptionResource::collection($subscriptions);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'plan' => ['required', 'string', 'max:255'],
        ]);

        $customer = Customer::firstOrCreate(
            ['merchant_id' => $merchant->id, 'email' => $data['email']],
            ['first_seen' => now()->toDateString()]
        );
        $plan = Plan::where('merchant_id', $merchant->id)->where('name', $data['plan'])->first();

        $subscription = Subscription::create([
            'merchant_id' => $merchant->id,
            'customer_id' => $customer->id,
            'plan_id' => $plan?->id,
            'public_id' => 'subs_'.Str::lower(Str::random(3)),
            'status' => 'active',
            'current_period_end' => now()->addMonth()->toDateString(),
        ]);
        $this->audit($request, 'subscription_started', $subscription->public_id);

        return response()->json(['data' => new SubscriptionResource($subscription->load(['customer', 'plan']))], 201);
    }

    /**
     * Stop a subscription: no further charges. Already-cancelled ones answer
     * 409 rather than pretending to cancel twice.
     */
    public function cancel(Request $request, string $id): JsonResponse
    {
        $merchant = $this->merchant($request);

        $subscription = Subscription::with(['customer', 'plan'])
            ->where('merchant_id', $merchant->id)
            ->where(fn ($q) => $q->where('public_id', $id)->orWhere('id', $id))
            ->firstOrFail();

        if ($subscription->status === 'cancelled') {
            return response()->json(['message' => 'This subscription is already cancelled.'], 409);
        }

        $subscription->update(['status' => 'cancelled', 'cancel_at' => now()]);
        $this->audit($request, 'subscription_cancelled', $subscription->public_id);

        return response()->json(['data' => new SubscriptionResource($subscription->fresh(['customer', 'plan']))]);
    }
}
