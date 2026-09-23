<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\Payout;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Platform-wide aggregates for the operator console.
 *
 * Every figure here spans all merchants — the merchant dashboard's
 * DashboardController is the per-merchant equivalent.
 */
class OverviewController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $days = (int) $request->query('days', '30');
        $days = max(1, min($days, 365));
        $since = now()->subDays($days);

        $succeeded = Payment::where('status', 'success')->where('created_at', '>=', $since);

        // Fees are what the gateway itself earns, so they are the headline
        // number here rather than the gross merchants receive.
        $volume = (int) (clone $succeeded)->sum('amount');
        $fees = (int) (clone $succeeded)->sum('fee_amount');

        $attempted = Payment::where('created_at', '>=', $since)->count();
        $successful = (clone $succeeded)->count();

        $series = Payment::where('created_at', '>=', $since)
            ->selectRaw("date(created_at) as day, SUM(CASE WHEN status = 'success' THEN amount ELSE 0 END) as volume, SUM(CASE WHEN status = 'success' THEN fee_amount ELSE 0 END) as fees, COUNT(*) as count")
            ->groupBy('day')
            ->orderBy('day')
            ->get();

        $providers = Payment::where('created_at', '>=', $since)
            ->selectRaw('provider, COUNT(*) as count')
            ->groupBy('provider')
            ->pluck('count', 'provider');

        // Merchants ranked by what they actually settled in the window.
        $topMerchants = Payment::where('payments.status', 'success')
            ->where('payments.created_at', '>=', $since)
            ->join('merchants', 'merchants.id', '=', 'payments.merchant_id')
            ->selectRaw('merchants.public_id, merchants.trading_name, merchants.status, SUM(payments.amount) as volume, SUM(payments.fee_amount) as fees, COUNT(*) as count')
            ->groupBy('merchants.id', 'merchants.public_id', 'merchants.trading_name', 'merchants.status')
            ->orderByDesc('volume')
            ->limit(8)
            ->get();

        return response()->json([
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
            'volume_series' => $series,
            'provider_split' => $providers,
            'top_merchants' => $topMerchants,
        ]);
    }
}
