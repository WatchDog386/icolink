<?php

namespace App\Services;

use App\Models\JournalLine;
use App\Models\Merchant;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;

class LedgerService
{
    /**
     * Post a set of balanced journal lines atomically.
     *
     * @param  array<int, array{account: string, debit?: int, credit?: int, narration?: string}>  $lines
     */
    public function post(Merchant $merchant, ?Payment $payment, array $lines, string $currency = 'KES'): void
    {
        $debit = collect($lines)->sum(fn (array $l): int => $l['debit'] ?? 0);
        $credit = collect($lines)->sum(fn (array $l): int => $l['credit'] ?? 0);

        if ($debit <= 0 || $debit !== $credit) {
            throw new \LogicException('Journal lines must balance with a positive total.');
        }

        DB::transaction(function () use ($merchant, $payment, $lines, $currency): void {
            foreach ($lines as $line) {
                JournalLine::create([
                    'merchant_id' => $merchant->id,
                    'payment_id' => $payment?->id,
                    'account' => $line['account'],
                    'debit' => $line['debit'] ?? 0,
                    'credit' => $line['credit'] ?? 0,
                    'currency' => $currency,
                    'narration' => $line['narration'] ?? null,
                ]);
            }
        });
    }

    /**
     * Derive an account balance from immutable history (minor units).
     */
    public function balance(Merchant $merchant, string $account, string $currency = 'KES'): int
    {
        return (int) JournalLine::where('merchant_id', $merchant->id)
            ->where('account', $account)
            ->where('currency', $currency)
            ->selectRaw('COALESCE(SUM(credit), 0) - COALESCE(SUM(debit), 0) as balance')
            ->value('balance');
    }
}
