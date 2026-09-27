<?php

namespace App\Services;

use App\Jobs\ProcessDisbursement;
use App\Models\Payment;
use App\Models\Refund;
use App\Models\User;
use App\Services\Payouts\Disbursements;
use App\Support\BalanceLock;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Refunds: money back to the customer, paid for from the business's
 * balance.
 *
 * Only a successful payment can be refunded, never beyond what's left of
 * it after earlier refunds, and only if the balance can cover it. The
 * amount leaves the balance when the refund is made (into refunds_payable)
 * and returns to it if the refund fails.
 */
class RefundService
{
    public function __construct(
        private LedgerService $ledger,
        private Disbursements $rails,
        private WebhookDispatcher $webhooks,
    ) {}

    /** What can still be refunded on a payment: its amount less refunds that haven't failed. */
    public function refundable(Payment $payment): int
    {
        return $payment->amount - (int) Refund::where('payment_id', $payment->id)->where('status', '!=', 'failed')->sum('amount');
    }

    public function create(Payment $payment, int $amount, ?string $reason, ?User $by): Refund
    {
        if ($payment->status !== 'success') {
            throw ValidationException::withMessages(['payment' => 'Only successful payments can be refunded.']);
        }

        $refund = BalanceLock::run($payment->merchant, (bool) $payment->livemode, $payment->currency, function () use ($payment, $amount, $reason, $by): Refund {
            $refundable = $this->refundable($payment);
            if ($refundable <= 0 || $amount <= 0) {
                throw ValidationException::withMessages(['amount' => 'This payment has already been refunded in full.']);
            }
            if ($amount > $refundable) {
                throw ValidationException::withMessages([
                    'amount' => $refundable > 0
                        ? sprintf('Only %s %s of this payment can still be refunded.', $payment->currency, number_format($refundable / 100, 2))
                        : 'This payment has already been refunded in full.',
                ]);
            }

            $available = $this->ledger->balance($payment->merchant, 'merchant_balance', $payment->currency, (bool) $payment->livemode);
            if ($amount > $available) {
                throw ValidationException::withMessages([
                    'amount' => sprintf('Your balance (%s %s) can\'t cover this refund yet.', $payment->currency, number_format($available / 100, 2)),
                ]);
            }

            return DB::transaction(function () use ($payment, $amount, $reason, $by, $refundable): Refund {
                $refund = Refund::create([
                    'merchant_id' => $payment->merchant_id,
                    'livemode' => (bool) $payment->livemode,
                    'payment_id' => $payment->id,
                    'requested_by' => $by?->id,
                    'public_id' => 'rfd_'.Str::lower(Str::random(12)),
                    'amount' => $amount,
                    'currency' => $payment->currency,
                    'type' => $amount === $payment->amount && $refundable === $payment->amount ? 'FULL' : 'PARTIAL',
                    'status' => 'processing',
                    'reason' => $reason,
                ]);

                $this->ledger->post($payment->merchant, $payment, [
                    ['account' => 'merchant_balance', 'debit' => $amount, 'narration' => "Refund {$refund->public_id} for {$payment->reference}"],
                    ['account' => 'refunds_payable', 'credit' => $amount, 'narration' => "Refund {$refund->public_id} for {$payment->reference}"],
                ], $payment->currency);

                return $refund;
            });
        });

        ProcessDisbursement::dispatch('refund', $refund->id);

        return $refund->fresh();
    }

    /**
     * Send the money back the way it came, once: M-Pesa refunds go to the
     * number that paid; card and Airtel refunds wait for an operator until
     * those rails are wired.
     */
    public function process(Refund $refund): void
    {
        $claimed = Refund::whereKey($refund->id)->where('status', 'processing')->whereNull('dispatched_at')->update(['dispatched_at' => now()]);
        $payment = $refund->payment;
        if ($claimed === 0 || $payment === null) {
            return;
        }

        $phone = $payment->meta['payer_phone'] ?? $payment->meta['phone'] ?? null;
        $channel = $payment->provider === 'mpesa' && $phone ? 'mpesa' : $payment->provider;

        $result = $this->rails->send(
            $channel,
            (string) $phone,
            $refund->amount,
            $refund->public_id,
            "Refund for {$payment->reference}",
            (bool) $refund->livemode,
        );

        match ($result['status']) {
            'success' => $this->complete($refund, true, $result['reference']),
            'failed' => $this->complete($refund, false, null, $result['failure']),
            default => $refund->update(['provider_reference' => $result['reference'], 'awaiting_operator' => $result['manual']]),
        };
    }

    /**
     * Record how the refund ended, exactly once. A failed refund's money
     * returns to the balance.
     */
    public function complete(Refund $refund, bool $succeeded, ?string $reference = null, ?string $failure = null): bool
    {
        $done = DB::transaction(function () use ($refund, $succeeded, $reference, $failure): ?Refund {
            $locked = Refund::with('payment.merchant')->whereKey($refund->id)->lockForUpdate()->first();
            if ($locked === null || $locked->status !== 'processing') {
                return null;
            }

            $locked->update([
                'status' => $succeeded ? 'success' : 'failed',
                'provider_reference' => $reference ?? $locked->provider_reference,
                'failure_reason' => $succeeded ? null : ($failure ?? 'The refund could not be completed.'),
                'completed_at' => now(),
                'awaiting_operator' => false,
            ]);

            $payment = $locked->payment;
            $this->ledger->post($payment->merchant, $payment, $succeeded
                ? [
                    ['account' => 'refunds_payable', 'debit' => $locked->amount, 'narration' => "Refund {$locked->public_id} paid"],
                    ['account' => 'refunds_paid', 'credit' => $locked->amount, 'narration' => "Refund {$locked->public_id} paid"],
                ]
                : [
                    ['account' => 'refunds_payable', 'debit' => $locked->amount, 'narration' => "Refund {$locked->public_id} failed: returned"],
                    ['account' => 'merchant_balance', 'credit' => $locked->amount, 'narration' => "Refund {$locked->public_id} failed: returned"],
                ], $locked->currency);

            return $locked;
        });

        if ($done === null) {
            return false;
        }

        $this->webhooks->broadcast($done->payment->merchant, $succeeded ? 'refund.processed' : 'refund.failed', [
            'id' => $done->public_id,
            'payment' => $done->payment->reference,
            'amount' => $done->amount,
            'currency' => $done->currency,
            'status' => $done->status,
            'failure_reason' => $done->failure_reason,
            'livemode' => (bool) $done->livemode,
        ]);

        return true;
    }
}
