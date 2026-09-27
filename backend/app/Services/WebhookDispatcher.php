<?php

namespace App\Services;

use App\Jobs\DispatchWebhook;
use App\Models\Merchant;
use App\Models\WebhookDelivery;
use App\Models\WebhookEndpoint;
use Illuminate\Support\Str;

class WebhookDispatcher
{
    /**
     * Queue a signed event delivery to every active endpoint.
     *
     * @param  array<string, mixed>  $payload
     */
    public function broadcast(Merchant $merchant, string $event, array $payload): void
    {
        $endpoints = WebhookEndpoint::where('merchant_id', $merchant->id)
            ->where('status', 'active')
            ->get();

        foreach ($endpoints as $endpoint) {
            $delivery = WebhookDelivery::create([
                'merchant_id' => $merchant->id,
                'webhook_endpoint_id' => $endpoint->id,
                'event_id' => 'evt_'.$this->randomId(),
                'event' => $event,
                'payload' => $payload,
                'status' => 'queued',
            ]);

            // After commit: a worker must never pick up a delivery (or send
            // news of a payment) that a rolled-back transaction undid.
            DispatchWebhook::dispatch($delivery->id)->afterCommit();
        }
    }

    /**
     * HMAC-SHA256 signature over "timestamp.payload".
     */
    public function sign(string $secret, string $payload, int $timestamp): string
    {
        return hash_hmac('sha256', "{$timestamp}.{$payload}", $secret);
    }

    private function randomId(): string
    {
        return substr(str_replace('-', '', (string) Str::uuid()), 0, 8);
    }
}
