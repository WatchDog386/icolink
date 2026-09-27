<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Models\JournalLine;
use App\Services\LedgerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BalanceController extends Controller
{
    use ResolvesMerchant;

    private const ACCOUNT = 'merchant_balance';

    /**
     * Movements on the merchant's balance, newest first, read straight from
     * the immutable journal. Each row carries the balance right after it.
     */
    public function history(Request $request, LedgerService $ledger): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'currency' => ['sometimes', 'string', 'size:3'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $currency = strtoupper($data['currency'] ?? 'KES');

        $live = $this->livemode($request);

        $lines = JournalLine::with('payment:id,reference')
            ->where('merchant_id', $merchant->id)
            ->where('livemode', $live)
            ->where('account', self::ACCOUNT)
            ->where('currency', $currency);

        $page = (clone $lines)->orderByDesc('id')->paginate($data['per_page'] ?? 20);

        $first = $page->items()[0] ?? null;
        $running = $first
            ? (int) (clone $lines)
                ->where('id', '<=', $first->id)
                ->selectRaw('COALESCE(SUM(credit), 0) - COALESCE(SUM(debit), 0) as balance')
                ->value('balance')
            : 0;

        $rows = [];
        foreach ($page->items() as $line) {
            $rows[] = [
                'id' => 'jl_'.$line->id,
                'type' => $line->credit > 0 ? 'credit' : 'debit',
                'amount' => $line->credit > 0 ? $line->credit : $line->debit,
                'balance_after' => $running,
                'narration' => $line->narration,
                'reference' => $line->payment?->reference,
                'created_at' => $line->created_at?->toISOString(),
            ];
            $running -= $line->credit - $line->debit;
        }

        return response()->json([
            'currency' => $currency,
            'balance' => $ledger->balance($merchant, self::ACCOUNT, $currency, $live),
            'data' => $rows,
            'meta' => [
                'total' => $page->total(),
                'per_page' => $page->perPage(),
                'current_page' => $page->currentPage(),
                'last_page' => $page->lastPage(),
            ],
        ]);
    }
}
