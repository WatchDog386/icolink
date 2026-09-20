<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\SubscriberResource;
use App\Models\Plan;
use App\Models\Subscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SubscriberController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $subscribers = Subscriber::with('plan')
            ->where('merchant_id', $this->merchant($request)->id)
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return SubscriberResource::collection($subscribers);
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

        $plan = Plan::where('merchant_id', $merchant->id)->where('name', $data['plan'])->first();

        $subscriber = Subscriber::create([
            'merchant_id' => $merchant->id,
            'plan_id' => $plan?->id,
            'customer_email' => $data['email'],
            'plan_name' => $data['plan'],
            'status' => 'active',
            'next_billing' => now()->addMonth()->toDateString(),
        ]);
        $this->audit($request, 'subscriber_added', $subscriber->customer_email);

        return response()->json(['data' => new SubscriberResource($subscriber->load('plan'))], 201);
    }
}
