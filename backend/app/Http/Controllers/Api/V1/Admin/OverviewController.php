<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\Payout;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

/**
 * Platform-wide aggregates for the operator console.
 *
 * Every figure here spans all merchants — the merchant dashboard's
 * DashboardController is the per-merchant equivalent.
 */
class OverviewController extends Controller
{
    /**
     * Seconds the figures count as fresh, then as usable-but-stale while one
     * request recomputes them in the background (stale-while-revalidate), so
     * operators never wait on full-table aggregates.
     *
     * @var array{int, int}
     */
    private const CACHE_WINDOW = [30, 300];

    public function index(Request $request): JsonResponse
    {
        $days = (int) $request->query('days', '30');
        $days = max(1, min($days, 365));

        return response()->json(
            Cache::flexible("admin:overview:{$days}", self::CACHE_WINDOW, fn (): array => $this->compute($days)),
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function compute(int $days): array
    {
        $since = now()->subDays($days);

        $succeeded = Payment::where('livemode', true)->where('status', 'success')->where('created_at', '>=', $since);

        // Fees are what the gateway itself earns, so they are the headline
        // number here rather than the gross merchants receive.
        $volume = (int) (clone $succeeded)->sum('amount');
        $fees = (int) (clone $succeeded)->sum('fee_amount');

        $attempted = Payment::where('livemode', true)->where('created_at', '>=', $since)->count();
        $successful = (clone $succeeded)->count();

        $series = Payment::where('livemode', true)->where('created_at', '>=', $since)
            ->selectRaw("date(created_at) as day, SUM(CASE WHEN status = 'success' THEN amount ELSE 0 END) as volume, SUM(CASE WHEN status = 'success' THEN fee_amount ELSE 0 END) as fees, COUNT(*) as count")
            ->groupBy('day')
            ->orderBy('day')
            ->get();

        $providers = Payment::where('livemode', true)->where('created_at', '>=', $since)
            ->selectRaw('provider, COUNT(*) as count')
            ->groupBy('provider')
            ->pluck('count', 'provider');

        // Merchants ranked by what they actually settled in the window.
        $topMerchants = Payment::where('payments.livemode', true)->where('payments.status', 'success')
            ->where('payments.created_at', '>=', $since)
            ->join('merchants', 'merchants.id', '=', 'payments.merchant_id')
            ->selectRaw('merchants.public_id, merchants.trading_name, merchants.status, SUM(payments.amount) as volume, SUM(payments.fee_amount) as fees, COUNT(*) as count')
            ->groupBy('merchants.id', 'merchants.public_id', 'merchants.trading_name', 'merchants.status')
            ->orderByDesc('volume')
            ->limit(8)
            ->get();

        return [
            'window_days' => $days,
            'volume' => $volume,
            'fees' => $fees,
            'transactions' => $attempted,
            'success_rate' => $attempted > 0 ? round($successful / $attempted * 100, 1) : 0.0,
            'merchants' => [
                'total' => Merchant::count(),
                'active' => Merchant::where('status', 'active')->count(),
                'pending' => Merchant::where('status', 'pending')->count(),
                'suspended' => Merchant::where('status', 'suspended')->count(),
            ],
            'users' => [
                'total' => User::count(),
                'platform_admins' => User::where('is_platform_admin', true)->count(),
                'with_two_factor' => User::where('two_factor_enabled', true)->count(),
            ],
            'payouts_pending' => (int) Payout::whereIn('status', ['requested', 'processing'])->sum('amount'),
            'volume_series' => $series->toArray(),
            'provider_split' => $providers->all(),
            'top_merchants' => $topMerchants->toArray(),
        ];
    }
}
