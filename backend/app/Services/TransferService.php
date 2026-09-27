<?php

namespace App\Services;

use App\Jobs\ProcessDisbursement;
use App\Models\Merchant;
use App\Models\Payout;
use App\Models\TransferRecipient;
use App\Models\User;
use App\Services\Payouts\Disbursements;
use App\Support\BalanceLock;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Transfers: money a business sends from its balance to a recipient.
 *
 * The amount leaves the balance the moment the transfer is made (into
 * transfers_out), so it can't be spent twice while it's on its way. If the
 * transfer fails, it goes back.
 */
class TransferService
{
    public function __construct(
        private LedgerService $ledger,
        private Disbursements $rails,
        private WebhookDispatcher $webhooks,
    ) {}

    public function create(Merchant $merchant, TransferRecipient $recipient, int $amount, string $currency, ?string $reason, bool $livemode, ?User $by): Payout
    {
        $payout = BalanceLock::run($merchant, $livemode, $currency, function () use ($merchant, $recipient, $amount, $currency, $reason, $livemode, $by): Payout {
            $available = $this->ledger->balance($merchant, 'merchant_balance', $currency, $livemode);
            if ($amount > $available) {
                throw ValidationException::withMessages([
                    'amount' => sprintf('Your %s balance is %s %s, so you can send up to that.', $livemode ? 'live' : 'test', $currency, number_format($available / 100, 2)),
                ]);
            }

            return DB::transaction(function () use ($merchant, $recipient, $amount, $currency, $reason, $livemode, $by): Payout {
                $payout = Payout::create([
                    'merchant_id' => $merchant->id,
                    'livemode' => $livemode,
                    'requested_by' => $by?->id,
                    'recipient_id' => $recipient->id,
                    'public_id' => 'po_'.Str::lower(Str::random(12)),
                    'amount' => $amount,
                    'currency' => $currency,
                    'channel' => $recipient->describe(),
                    'reason' => $reason,
                    'status' => 'processing',
                ]);

                $this->ledger->post($merchant, null, [
                    ['account' => 'merchant_balance', 'debit' => $amount, 'narration' => "Transfer {$payout->public_id} to {$recipient->name}"],
                    ['account' => 'transfers_out', 'credit' => $amount, 'narration' => "Transfer {$payout->public_id} to {$recipient->name}"],
                ], $currency, $livemode);

                return $payout;
            });
        });

        ProcessDisbursement::dispatch('transfer', $payout->id);

        return $payout->fresh();
    }

    /**
     * Hand the transfer to its rail, once. The dispatched_at stamp is taken
     * atomically first, so a retried job never sends the money twice.
     */
    public function process(Payout $payout): void
    {
        $claimed = Payout::whereKey($payout->id)->where('status', 'processing')->whereNull('dispatched_at')->update(['dispatched_at' => now()]);
        if ($claimed === 0 || $payout->recipient === null) {
            return;
        }

        $result = $this->rails->send(
            $payout->recipient->type,
            $payout->recipient->account,
            $payout->amount,
            $payout->public_id,
            $payout->reason ?? "Transfer {$payout->public_id}",
            (bool) $payout->livemode,
        );

        match ($result['status']) {
            'success' => $this->complete($payout, true, $result['reference']),
            'failed' => $this->complete($payout, false, null, $result['failure']),
            default => $payout->update(['provider_reference' => $result['reference'], 'awaiting_operator' => $result['manual']]),
        };
    }

    /**
     * Record how the transfer ended, exactly once. A failed transfer's money
     * returns to the balance.
     */
    public function complete(Payout $payout, bool $succeeded, ?string $reference = null, ?string $failure = null): bool
    {
        $done = DB::transaction(function () use ($payout, $succeeded, $reference, $failure): ?Payout {
            $locked = Payout::with('merchant')->whereKey($payout->id)->lockForUpdate()->first();
            if ($locked === null || $locked->status !== 'processing') {
                return null;
            }

            $locked->update([
                'status' => $succeeded ? 'success' : 'failed',
                'provider_reference' => $reference ?? $locked->provider_reference,
                'failure_reason' => $succeeded ? null : ($failure ?? 'The transfer could not be completed.'),
                'settled_at' => $succeeded ? now() : null,
                'awaiting_operator' => false,
            ]);

            if (! $succeeded) {
                $this->ledger->post($locked->merchant, null, [
                    ['account' => 'transfers_out', 'debit' => $locked->amount, 'narration' => "Transfer {$locked->public_id} failed: returned"],
                    ['account' => 'merchant_balance', 'credit' => $locked->amount, 'narration' => "Transfer {$locked->public_id} failed: returned"],
                ], $locked->currency, (bool) $locked->livemode);
            }

            return $locked;
        });

        if ($done === null) {
            return false;
        }

        $this->webhooks->broadcast($done->merchant, $succeeded ? 'transfer.success' : 'transfer.failed', [
            'id' => $done->public_id,
            'amount' => $done->amount,
            'currency' => $done->currency,
            'recipient' => $done->channel,
            'status' => $done->status,
            'reference' => $done->provider_reference,
            'failure_reason' => $done->failure_reason,
            'livemode' => (bool) $done->livemode,
        ]);

        return true;
    }
}
