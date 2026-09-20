<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\WebhookDeliveryResource;
use App\Http\Resources\Api\V1\WebhookEndpointResource;
use App\Jobs\DispatchWebhook;
use App\Models\WebhookDelivery;
use App\Models\WebhookEndpoint;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class WebhookController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function endpoints(Request $request): AnonymousResourceCollection
    {
        $endpoints = WebhookEndpoint::where('merchant_id', $this->merchant($request)->id)
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return WebhookEndpointResource::collection($endpoints);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function storeEndpoint(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'url' => ['required', 'url', 'max:2048'],
        ]);

        $endpoint = WebhookEndpoint::create([
            'merchant_id' => $merchant->id,
            'url' => $data['url'],
            'secret' => 'whsec_'.Str::random(32),
            'status' => 'active',
        ]);
        $this->audit($request, 'webhook_endpoint_added', $endpoint->url);

        return response()->json(['data' => new WebhookEndpointResource($endpoint)], 201);
    }

    /**
     * Send a signed test event to the endpoint.
     */
    public function sendTest(Request $request, string $id): JsonResponse
    {
        $merchant = $this->merchant($request);

        $endpoint = WebhookEndpoint::where('merchant_id', $merchant->id)->findOrFail($id);

        $delivery = WebhookDelivery::create([
            'merchant_id' => $merchant->id,
            'webhook_endpoint_id' => $endpoint->id,
            'event_id' => 'evt_'.Str::lower(Str::random(8)),
            'event' => 'payment.success',
            'payload' => ['test' => true, 'reference' => 'ORDER-TEST'],
            'status' => 'queued',
        ]);

        DispatchWebhook::dispatch($delivery->id);

        return response()->json(['data' => new WebhookDeliveryResource($delivery)], 201);
    }

    /**
     * Display a listing of the resource.
     */
    public function deliveries(Request $request): AnonymousResourceCollection
    {
        $deliveries = WebhookDelivery::with('endpoint')
            ->where('merchant_id', $this->merchant($request)->id)
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return WebhookDeliveryResource::collection($deliveries);
    }

    /**
     * Requeue a delivery for another attempt.
     */
    public function replay(Request $request, string $id): JsonResponse
    {
        $merchant = $this->merchant($request);

        $delivery = WebhookDelivery::where('merchant_id', $merchant->id)
            ->where(fn ($q) => $q->where('event_id', $id)->orWhere('id', $id))
            ->firstOrFail();

        $delivery->update(['status' => 'queued']);
        DispatchWebhook::dispatch($delivery->id);
        $this->audit($request, 'webhook_replayed', $delivery->event_id);

        return response()->json(['data' => new WebhookDeliveryResource($delivery->fresh())]);
    }
}
