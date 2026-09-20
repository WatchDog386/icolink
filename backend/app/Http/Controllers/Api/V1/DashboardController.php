<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\PaymentResource;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    use ResolvesMerchant;

    /**
     * Home aggregates: KPIs, volume series, method split, activity.
     */
    public function home(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);
        $id = $merchant->id;

        $gross = (int) Payment::where('merchant_id', $id)->where('status', 'success')->sum('amount');
        $net = (int) Payment::where('merchant_id', $id)->where('status', 'success')->sum('net_amount');
        $count = Payment::where('merchant_id', $id)->count();
        $attempted = max($count, 1);
        $successRate = round(Payment::where('merchant_id', $id)->where('status', 'success')->count() / $attempted * 100, 1);

        $series = Payment::where('merchant_id', $id)
            ->where('created_at', '>=', now()->subDays(7))
            ->selectRaw('date(created_at) as day, SUM(amount) as volume, COUNT(*) as count')
            ->groupBy('day')
            ->orderBy('day')
            ->get();

        $methods = Payment::where('merchant_id', $id)
            ->selectRaw('provider, COUNT(*) as count')
            ->groupBy('provider')
            ->pluck('count', 'provider');

        $total = max((int) $methods->sum(), 1);
        $split = $methods->map(fn (int $c): float => round($c / $total * 100, 1));

        $recent = Payment::where('merchant_id', $id)->latest()->limit(6)->get();

        return response()->json([
            'gross' => $gross,
            'net' => $net,
            'transactions' => $count,
            'success_rate' => $successRate,
            'volume_series' => $series,
            'method_split' => $split,
            'recent_payments' => PaymentResource::collection($recent),
        ]);
    }
}
