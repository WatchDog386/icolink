<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\PaymentResource;
use App\Models\Dispute;
use App\Models\Payment;
use App\Models\Settlement;
use App\Support\MerchantCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * The dashboard's aggregate views. Both are cached per merchant
 * (MerchantCache): a new payment, refund, dispute, settlement or payout
 * flushes them, so figures are fresh after any change and cheap otherwise.
 */
class DashboardController extends Controller
{
    use ResolvesMerchant;

    /** Backstop lifetimes; model events flush these as soon as money moves. */
    private const HOME_TTL = 60;

    private const INSIGHTS_TTL = 120;

    /**
     * Home aggregates: KPIs, volume series, method split, activity.
     */
    public function home(Request $request): JsonResponse
    {
        $id = $this->merchant($request)->id;
        $live = $this->livemode($request);
        $mode = $live ? 'live' : 'test';

        return response()->json(MerchantCache::remember($id, "dashboard.home.{$mode}", self::HOME_TTL, function () use ($id, $live): array {
            // One pass over the merchant's payments for all four totals.
            $totals = Payment::where('merchant_id', $id)->where('livemode', $live)
                ->selectRaw("COUNT(*) as attempts, SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as successful, SUM(CASE WHEN status = 'success' THEN amount ELSE 0 END) as gross, SUM(CASE WHEN status = 'success' THEN net_amount ELSE 0 END) as net")
                ->toBase()
                ->first();
            $count = (int) $totals->attempts;

            $series = Payment::where('merchant_id', $id)->where('livemode', $live)
                ->where('created_at', '>=', now()->subDays(7))
                ->selectRaw('date(created_at) as day, SUM(amount) as volume, COUNT(*) as count')
                ->groupBy('day')
                ->orderBy('day')
                ->toBase()
                ->get()
                ->map(fn (object $row): array => [
                    'day' => (string) $row->day,
                    'volume' => (int) $row->volume,
                    'count' => (int) $row->count,
                ]);

            $methods = Payment::where('merchant_id', $id)->where('livemode', $live)
                ->selectRaw('provider, COUNT(*) as count')
                ->groupBy('provider')
                ->pluck('count', 'provider');

            $total = max((int) $methods->sum(), 1);
            $split = $methods->map(fn (int $c): float => round($c / $total * 100, 1));

            $recent = Payment::where('merchant_id', $id)->where('livemode', $live)->latest()->limit(6)->get();

            return [
                'gross' => (int) $totals->gross,
                'net' => (int) $totals->net,
                'transactions' => $count,
                'success_rate' => round((int) $totals->successful / max($count, 1) * 100, 1),
                'volume_series' => $series->all(),
                'method_split' => $split->all(),
                'recent_payments' => PaymentResource::collection($recent)->resolve(),
            ];
        }));
    }

    /**
     * Command Center insights for one currency over the last `days` days.
     *
     * Rates are null rather than 0 when there were no attempts, so the
     * dashboard can say "no data" instead of drawing a 0% it never measured.
     */
    public function insights(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'days' => ['sometimes', 'integer', 'min:1', 'max:366'],
            'currency' => ['sometimes', 'string', 'size:3'],
        ]);

        $days = (int) ($data['days'] ?? 30);
        $currency = strtoupper($data['currency'] ?? 'KES');
        $live = $this->livemode($request);

        return response()->json(MerchantCache::remember(
            $merchant->id,
            'dashboard.insights.'.($live ? 'live' : 'test').".{$currency}.{$days}",
            self::INSIGHTS_TTL,
            fn (): array => $this->computeInsights($merchant->id, $currency, $days, $live),
        ));
    }

    /**
     * @return array<string, mixed>
     */
    private function computeInsights(int $merchantId, string $currency, int $days, bool $live): array
    {
        $since = now()->subDays($days - 1)->startOfDay();

        $window = Payment::where('merchant_id', $merchantId)
            ->where('livemode', $live)
            ->where('currency', $currency)
            ->where('created_at', '>=', $since);

        $attempts = (clone $window)->count();
        $successful = (clone $window)->where('status', 'success');
        $successCount = (clone $successful)->count();
        $revenue = (int) (clone $successful)->sum('amount');
        $failed = (clone $window)->where('status', 'failed')->count();

        // A checkout still pending after half an hour was left by the customer.
        $abandoned = (clone $window)
            ->where('status', 'pending')
            ->where('created_at', '<', now()->subMinutes(30))
            ->count();

        $series = (clone $successful)
            ->selectRaw('date(created_at) as day, provider, SUM(amount) as amount, COUNT(*) as count')
            ->groupBy('day', 'provider')
            ->orderBy('day')
            ->get()
            ->map(fn ($row): array => [
                'day' => (string) $row->day,
                'provider' => $row->provider,
                'amount' => (int) $row->amount,
                'count' => (int) $row->count,
            ]);

        $issues = (clone $window)
            ->where('status', 'failed')
            ->selectRaw('provider, COUNT(*) as count')
            ->groupBy('provider')
            ->orderByDesc('count')
            ->get()
            ->map(fn ($row): array => ['provider' => $row->provider, 'count' => (int) $row->count]);

        // Only live money is settled.
        $pending = Settlement::where('merchant_id', $merchantId)
            ->when(! $live, fn ($q) => $q->whereRaw('1 = 0'))
            ->where('currency', $currency)
            ->where('status', 'pending');

        $currencies = Payment::where('merchant_id', $merchantId)
            ->where('livemode', $live)
            ->distinct()
            ->pluck('currency')
            ->push('KES')
            ->map(fn (string $c): string => strtoupper($c))
            ->unique()
            ->sort()
            ->values();

        return [
            'window_days' => $days,
            'currency' => $currency,
            'currencies' => $currencies->all(),
            'revenue' => $revenue,
            'transactions' => $attempts,
            'successful' => $successCount,
            'failed' => $failed,
            'abandoned' => $abandoned,
            'success_rate' => $attempts ? round($successCount / $attempts * 100, 1) : null,
            'abandonment_rate' => $attempts ? round($abandoned / $attempts * 100, 1) : null,
            'average_value' => $successCount ? intdiv($revenue, $successCount) : 0,
            'pending_settlements' => (clone $pending)->exists() ? (int) $pending->sum('net') : null,
            'open_disputes' => Dispute::where('merchant_id', $merchantId)
                ->where(fn ($q) => $q->whereHas('payment', fn ($p) => $p->where('livemode', $live))
                    ->when($live, fn ($q) => $q->orWhereNull('payment_id')))
                ->whereIn('status', ['needs_response', 'under_review'])
                ->count(),
            'revenue_series' => $series->all(),
            'payment_issues' => $issues->all(),
        ];
    }
}
