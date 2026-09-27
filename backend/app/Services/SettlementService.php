<?php

namespace App\Services;

use App\Jobs\ProcessDisbursement;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\PayoutAccount;
use App\Models\Settlement;
use App\Services\Payouts\Disbursements;
use App\Support\BalanceLock;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Settlements: paying a business's collections out to its own primary
 * payout account (bank, or M-Pesa Paybill/Till). Live money only.
 *
 * A settlement covers the successful payments that arrived before the
 * cutoff (T+1: yesterday's collections, paid this morning) and weren't
 * settled yet. It pays out their net, less anything the balance no longer
 * holds because refunds or transfers already took it (the deductions).
 */
class SettlementService
{
    /** Business days and settlement periods are Nairobi's. */
    private const TIMEZONE = 'Africa/Nairobi';

    /** Below one shilling there is nothing worth paying out. */
    private const MINIMUM = 100;

    public function __construct(
        private LedgerService $ledger,
        private Disbursements $rails,
    ) {}

    /**
     * Settle one merchant's collections in one currency up to the cutoff.
     * Returns the settlement, or null when there was nothing to settle or
     * nowhere to pay it.
     */
    public function settle(Merchant $merchant, string $currency, CarbonInterface $cutoff): ?Settlement
    {
        $account = $merchant->primaryPayoutAccount();
        if ($account === null) {
            Log::notice("Merchant {$merchant->public_id} has collections to settle but no primary payout account.");

            return null;
        }

        $settlement = BalanceLock::run($merchant, true, $currency, function () use ($merchant, $currency, $cutoff, $account): ?Settlement {
            $due = Payment::where('merchant_id', $merchant->id)
                ->where('livemode', true)
                ->where('status', 'success')
                ->where('currency', $currency)
                ->whereNull('settlement_id')
                ->where('paid_at', '<', $cutoff);

            $totals = (clone $due)->selectRaw('COUNT(*) as count, COALESCE(SUM(amount), 0) as gross, COALESCE(SUM(fee_amount), 0) as fees, COALESCE(SUM(net_amount), 0) as net')
                ->toBase()
                ->first();
            if ((int) $totals->count === 0) {
                return null;
            }

            // Money that arrived since the cutoff is in the balance but isn't
            // due yet; it can't be paid out today.
            $notYetDue = (int) Payment::where('merchant_id', $merchant->id)
                ->where('livemode', true)
                ->where('status', 'success')
                ->where('currency', $currency)
                ->whereNull('settlement_id')
                ->where('paid_at', '>=', $cutoff)
                ->sum('net_amount');

            $available = max(0, $this->ledger->balance($merchant, 'merchant_balance', $currency) - $notYetDue);
            $net = min((int) $totals->net, $available);
            $net = $net >= self::MINIMUM ? $net : 0;

            return DB::transaction(function () use ($merchant, $currency, $cutoff, $account, $totals, $net, $due): Settlement {
                $settlement = Settlement::create([
                    'merchant_id' => $merchant->id,
                    'payout_account_id' => $account->id,
                    'public_id' => 'stl_'.Str::lower(Str::random(12)),
                    // The collection day, as a Kenyan business counts days.
                    'period' => $cutoff->copy()->setTimezone(self::TIMEZONE)->subDay()->toDateString(),
                    'gross' => (int) $totals->gross,
                    'fees' => (int) $totals->fees,
                    'deductions' => (int) $totals->net - $net,
                    'net' => $net,
                    'currency' => $currency,
                    // Nothing left to send: refunds and transfers already
                    // paid it all out.
                    'status' => $net > 0 ? 'processing' : 'settled',
                    'settled_at' => $net > 0 ? null : now(),
                ]);

                (clone $due)->update(['settlement_id' => $settlement->id]);

                if ($net > 0) {
                    $this->ledger->post($merchant, null, [
                        ['account' => 'merchant_balance', 'debit' => $net, 'narration' => "Settlement {$settlement->public_id} to {$account->describe()}"],
                        ['account' => 'settlements_in_transit', 'credit' => $net, 'narration' => "Settlement {$settlement->public_id} to {$account->describe()}"],
                    ], $currency, true);
                }

                return $settlement;
            });
        });

        if ($settlement?->status === 'processing') {
            ProcessDisbursement::dispatch('settlement', $settlement->id);
        }

        return $settlement?->fresh();
    }

    /**
     * A withdrawal: the business asks for money from its live balance, now,
     * paid to its primary payout account like a settlement. Payments are
     * not linked; the next settlement deducts what was withdrawn.
     */
    public function withdraw(Merchant $merchant, int $amount, string $currency, ?PayoutAccount $account = null): Settlement
    {
        $account ??= $merchant->primaryPayoutAccount();
        if ($account === null) {
            throw ValidationException::withMessages(['amount' => 'Add a payout account before withdrawing.']);
        }

        $settlement = BalanceLock::run($merchant, true, $currency, function () use ($merchant, $amount, $currency, $account): Settlement {
            $available = $this->ledger->balance($merchant, 'merchant_balance', $currency);
            if ($amount > $available) {
                throw ValidationException::withMessages([
                    'amount' => sprintf('Your balance is %s %s, so you can withdraw up to that.', $currency, number_format($available / 100, 2)),
                ]);
            }

            return DB::transaction(function () use ($merchant, $amount, $currency, $account): Settlement {
                $settlement = Settlement::create([
                    'merchant_id' => $merchant->id,
                    'payout_account_id' => $account->id,
                    'kind' => 'withdrawal',
                    'public_id' => 'stl_'.Str::lower(Str::random(12)),
                    'period' => now(self::TIMEZONE)->toDateString(),
                    'gross' => 0,
                    'fees' => 0,
                    'deductions' => 0,
                    'net' => $amount,
                    'currency' => $currency,
                    'status' => 'processing',
                ]);

                $this->ledger->post($merchant, null, [
                    ['account' => 'merchant_balance', 'debit' => $amount, 'narration' => "Withdrawal {$settlement->public_id} to {$account->describe()}"],
                    ['account' => 'settlements_in_transit', 'credit' => $amount, 'narration' => "Withdrawal {$settlement->public_id} to {$account->describe()}"],
                ], $currency, true);

                return $settlement;
            });
        });

        ProcessDisbursement::dispatch('settlement', $settlement->id);

        return $settlement->fresh();
    }

    /** Send a settlement to its payout account, once. */
    public function process(Settlement $settlement): void
    {
        $claimed = Settlement::whereKey($settlement->id)->where('status', 'processing')->whereNull('dispatched_at')->update(['dispatched_at' => now()]);
        $account = $settlement->payoutAccount;
        if ($claimed === 0 || $account === null) {
            return;
        }

        // A plain M-Pesa number (a starter business's own) is paid by B2C.
        // Paybills and Tills need Daraja B2B, not wired yet: like bank
        // accounts, an operator pays them and confirms.
        $channel = $account->kind === 'mpesa' && $account->provider === PayoutAccount::MPESA_PHONE ? 'mpesa' : 'bank';
        $result = $this->rails->send($channel, $account->account_number, $settlement->net, $settlement->public_id, "Settlement {$settlement->period?->toDateString()}", true);

        match ($result['status']) {
            'success' => $this->complete($settlement, true, $result['reference']),
            'failed' => $this->complete($settlement, false, null, $result['failure']),
            default => $settlement->update(['reference' => $result['reference'], 'awaiting_operator' => $result['manual']]),
        };
    }

    /**
     * Record how the settlement ended, exactly once. A failed settlement's
     * money returns to the balance and its payments are settled again next
     * time.
     */
    public function complete(Settlement $settlement, bool $succeeded, ?string $reference = null, ?string $failure = null): bool
    {
        return (bool) DB::transaction(function () use ($settlement, $succeeded, $reference, $failure): bool {
            $locked = Settlement::with(['merchant', 'payoutAccount'])->whereKey($settlement->id)->lockForUpdate()->first();
            if ($locked === null || $locked->status !== 'processing') {
                return false;
            }

            $locked->update([
                'status' => $succeeded ? 'settled' : 'failed',
                'reference' => $reference ?? $locked->reference,
                'failure_reason' => $succeeded ? null : ($failure ?? 'The settlement could not be paid.'),
                'settled_at' => $succeeded ? now() : null,
                'awaiting_operator' => false,
            ]);

            $to = $locked->payoutAccount?->describe() ?? 'payout account';
            $this->ledger->post($locked->merchant, null, $succeeded
                ? [
                    ['account' => 'settlements_in_transit', 'debit' => $locked->net, 'narration' => "Settlement {$locked->public_id} paid to {$to}"],
                    ['account' => 'bank_settlements', 'credit' => $locked->net, 'narration' => "Settlement {$locked->public_id} paid to {$to}"],
                ]
                : [
                    ['account' => 'settlements_in_transit', 'debit' => $locked->net, 'narration' => "Settlement {$locked->public_id} failed: returned"],
                    ['account' => 'merchant_balance', 'credit' => $locked->net, 'narration' => "Settlement {$locked->public_id} failed: returned"],
                ], $locked->currency, true);

            if (! $succeeded) {
                Payment::where('settlement_id', $locked->id)->update(['settlement_id' => null]);
            }

            return true;
        });
    }
}
