<?php

namespace App\Jobs;

use App\Models\WebhookDelivery;
use App\Services\WebhookDispatcher;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Http;

class DispatchWebhook implements ShouldQueue
{
    use Queueable;

    public int $tries = 5;

    /** @return array<int, int> */
    public function backoff(): array
    {
        return [60, 300, 900, 3600];
    }

    /**
     * Create a new job instance.
     */
    public function __construct(public int $deliveryId) {}

    /**
     * Execute the job.
     */
    public function handle(WebhookDispatcher $dispatcher): void
    {
        $delivery = WebhookDelivery::with('endpoint')->findOrFail($this->deliveryId);
        $endpoint = $delivery->endpoint;

        if (! $endpoint || $endpoint->status !== 'active') {
            $delivery->update(['status' => 'cancelled']);

            return;
        }

        $timestamp = time();
        $body = json_encode([
            'id' => $delivery->event_id,
            'event' => $delivery->event,
            'created_at' => $delivery->created_at?->toISOString(),
            'data' => $delivery->payload,
        ]);

        try {
            $response = Http::timeout(15)
                ->withHeaders([
                    'X-PesaFlow-Signature' => $dispatcher->sign($endpoint->secret, $body, $timestamp),
                    'X-PesaFlow-Timestamp' => (string) $timestamp,
                    'X-PesaFlow-Event' => $delivery->event,
                    'Content-Type' => 'application/json',
                ])
                ->withBody($body, 'application/json')
                ->post($endpoint->url);

            $delivery->increment('attempts');

            if ($response->successful()) {
                $delivery->update(['status' => 'delivered', 'response_code' => $response->status()]);
            } else {
                $delivery->update(['status' => 'retrying', 'response_code' => $response->status()]);
                throw new \RuntimeException("Webhook endpoint responded {$response->status()}");
            }
        } catch (\Throwable $e) {
            $delivery->increment('attempts');
            $delivery->update(['status' => 'retrying']);

            throw $e;
        }
    }

    /**
     * Handle a job failure after all retries are exhausted.
     */
    public function failed(): void
    {
        WebhookDelivery::whereKey($this->deliveryId)->update(['status' => 'failed']);
    }
}
