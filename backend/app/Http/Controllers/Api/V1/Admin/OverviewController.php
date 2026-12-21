<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\Invoice;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\Payout;
use App\Models\PortfolioItem;
use App\Models\Receipt;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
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

        $invoiceStatusSplit = Invoice::query()
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status')
            ->map(fn ($count): int => (int) $count)
            ->all();

        $receiptStatusSplit = Receipt::query()
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status')
            ->map(fn ($count): int => (int) $count)
            ->all();

        $billingSeries = $this->billingSeries();

        $recentInvoices = Invoice::latest()->limit(5)->get()->map(fn (Invoice $invoice): array => [
            'id' => $invoice->public_id,
            'invoice_number' => $invoice->invoice_number,
            'customer_name' => $invoice->customer_name,
            'total_amount' => $invoice->total_amount,
            'balance_due' => $invoice->balance_due,
            'status' => $invoice->status,
            'invoice_date' => $invoice->invoice_date?->toDateString(),
            'due_date' => $invoice->due_date?->toDateString(),
        ])->all();

        $recentReceipts = Receipt::latest()->limit(5)->get()->map(fn (Receipt $receipt): array => [
            'id' => $receipt->public_id,
            'receipt_number' => $receipt->receipt_number,
            'customer_name' => $receipt->customer_name,
            'total' => $receipt->total,
            'amount_paid' => $receipt->amount_paid,
            'status' => $receipt->status,
            'payment_date' => $receipt->payment_date?->toDateString(),
        ])->all();

        $recentBlogPosts = BlogPost::latest()->limit(5)->get()->map(fn (BlogPost $post): array => [
            'id' => $post->public_id,
            'title' => $post->title,
            'slug' => $post->slug,
            'category' => $post->category,
            'status' => $post->status,
            'published_at' => $post->published_at?->toIso8601String(),
            'image_url' => $post->image_url,
        ])->all();

        $recentPortfolio = PortfolioItem::latest()->limit(5)->get()->map(fn (PortfolioItem $item): array => [
            'id' => $item->public_id,
            'title' => $item->title,
            'category' => $item->category,
            'status' => $item->status,
            'uploaded_at' => $item->uploaded_at?->toIso8601String(),
            'image_url' => $item->image_url,
        ])->all();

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
            'billing' => [
                'invoices' => Invoice::count(),
                'outstanding_invoices' => Invoice::whereNotIn('status', ['paid', 'completed', 'cancelled'])->count(),
                'outstanding_amount' => (int) Invoice::whereNotIn('status', ['paid', 'completed', 'cancelled'])->sum('balance_due'),
                'invoiced_total' => (int) Invoice::where('status', '!=', 'cancelled')->sum('total_amount'),
                'collected_total' => (int) Invoice::sum('amount_paid'),
                'receipts' => Receipt::count(),
                'receipts_total' => (int) Receipt::whereNotIn('status', ['draft', 'cancelled'])->sum('amount_paid'),
            ],
            'content' => [
                'blog_posts' => BlogPost::count(),
                'published_blog_posts' => BlogPost::where('status', 'published')->count(),
                'portfolio_items' => PortfolioItem::count(),
                'published_portfolio_items' => PortfolioItem::where('status', 'published')->count(),
            ],
            'invoice_status_split' => $invoiceStatusSplit,
            'receipt_status_split' => $receiptStatusSplit,
            'billing_series' => $billingSeries,
            'recent_invoices' => $recentInvoices,
            'recent_receipts' => $recentReceipts,
            'recent_blog_posts' => $recentBlogPosts,
            'recent_portfolio_items' => $recentPortfolio,
        ];
    }

    /**
     * Invoiced and collected amounts for the last six months, for the
     * operator dashboard's bar chart.
     *
     * @return list<array{month: string, label: string, invoiced: int, collected: int}>
     */
    private function billingSeries(): array
    {
        $start = now()->subMonths(5)->startOfMonth();
        $buckets = [];

        for ($i = 0; $i < 6; $i++) {
            $month = $start->copy()->addMonths($i);
            $key = $month->format('Y-m');
            $buckets[$key] = [
                'month' => $key,
                'label' => $month->format('M'),
                'invoiced' => 0,
                'collected' => 0,
            ];
        }

        $invoices = Invoice::where('status', '!=', 'cancelled')
            ->where('created_at', '>=', $start)
            ->get(['created_at', 'total_amount', 'amount_paid']);

        foreach ($invoices as $invoice) {
            $key = Carbon::parse($invoice->created_at)->format('Y-m');
            if (! isset($buckets[$key])) {
                continue;
            }
            $buckets[$key]['invoiced'] += (int) $invoice->total_amount;
            $buckets[$key]['collected'] += (int) $invoice->amount_paid;
        }

        return array_values($buckets);
    }
}
