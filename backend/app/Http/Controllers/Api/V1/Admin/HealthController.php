<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\WebhookDelivery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

/**
 * Operational health: are the rails working, and is anything stuck?
 *
 * Success rate per provider is the number that actually tells an operator
 * whether one rail is having a bad morning, so it leads.
 */
class HealthController extends Controller
{
    /**
     * Fresh for 15 seconds, then served stale for up to a minute while it
     * recomputes: close to live, without every refresh re-scanning payments.
     *
     * @var array{int, int}
     */
    private const CACHE_WINDOW = [15, 60];

    public function index(Request $request): JsonResponse
    {
        $hours = max(1, min((int) $request->query('hours', '24'), 720));

        return response()->json(
            Cache::flexible("admin:health:{$hours}", self::CACHE_WINDOW, fn (): array => $this->compute($hours)),
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function compute(int $hours): array
    {
        $since = now()->subHours($hours);

        // Rails health is about real traffic; test payments are simulated.
        $byProvider = Payment::where('livemode', true)->where('created_at', '>=', $since)
            ->selectRaw("provider, COUNT(*) as attempts, SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as succeeded, SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed")
            ->groupBy('provider')
            ->get()
            ->map(fn ($r): array => [
                'provider' => $r->provider,
                'attempts' => (int) $r->attempts,
                'succeeded' => (int) $r->succeeded,
                'failed' => (int) $r->failed,
                'success_rate' => $r->attempts > 0 ? round($r->succeeded / $r->attempts * 100, 1) : 0.0,
            ])
            ->all();

        $webhooks = WebhookDelivery::where('created_at', '>=', $since)
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        $stuck = WebhookDelivery::with('merchant:id,public_id,trading_name')
            ->whereIn('status', ['failed', 'queued'])
            ->where('attempts', '>=', 1)
            ->latest()
            ->limit(15)
            ->get()
            ->map(fn (WebhookDelivery $d): array => [
                'id' => $d->id,
                'event' => $d->event,
                'status' => $d->status,
                'attempts' => (int) $d->attempts,
                'response_code' => $d->response_code,
                'merchant' => $d->merchant?->trading_name,
                'created_at' => $d->created_at?->toISOString(),
            ])
            ->all();

        return [
            'window_hours' => $hours,
            'providers' => $byProvider,
            'webhooks' => [
                'delivered' => (int) ($webhooks['delivered'] ?? 0),
                'failed' => (int) ($webhooks['failed'] ?? 0),
                'queued' => (int) ($webhooks['queued'] ?? 0),
            ],
            'recent_webhook_problems' => $stuck,
        ];
    }
}
