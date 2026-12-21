<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\IdempotencyKey;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\PaymentLink;
use App\Services\Payments\AirtelDriver;
use App\Services\Payments\CardDriver;
use App\Services\Payments\MpesaDriver;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

class PaymentService
{
    /** Seconds an idempotency lock is held, and how long a duplicate waits for it. */
    private const LOCK_SECONDS = 30;

    private const LOCK_WAIT_SECONDS = 10;

    /** A payment still waiting for the provider's answer. */
    public const OPEN_STATUSES = ['pending', 'processing'];

    /**
     * Final outcomes. "review" means money arrived but not as asked (a
     * different amount), so it is held for an operator instead of credited.
     */
    public const OUTCOMES = ['success', 'failed', 'abandoned', 'review'];

    public function __construct(
        private FeeService $fees,
        private LedgerService $ledger,
        private WebhookDispatcher $webhooks,
        private MpesaDriver $mpesa,
        private AirtelDriver $airtel,
        private CardDriver $card,
    ) {}

    /**
     * Initialize a payment: idempotent create, fee + ledger posting,
     * then provider dispatch. Amounts are minor units.
     *
     * Requests carrying the same Idempotency-Key are serialised with a cache
     * lock, so two that arrive together can't both create a payment: the
     * second waits, then replays the first one's result.
     *
     * @param  array{amount: int, currency?: string, email?: string, phone?: string, reference?: string, payment_method?: string, callback_url?: string, customer_id?: int, payment_link_id?: int, description?: string, defer?: bool}  $data
     * @return array{payment: Payment, replayed: bool}
     */
    public function initialize(Merchant $merchant, array $data, ?string $idempotencyKey, bool $livemode): array
    {
        if (! $idempotencyKey) {
            return $this->create($merchant, $data, null, $livemode);
        }

        try {
            return Cache::lock("payments:idempotency:{$merchant->id}:".sha1($idempotencyKey), self::LOCK_SECONDS)
                ->block(self::LOCK_WAIT_SECONDS, fn (): array => $this->replay($merchant, $data, $idempotencyKey)
                    ?? $this->create($merchant, $data, $idempotencyKey, $livemode));
        } catch (LockTimeoutException) {
            abort(409, 'A request with this Idempotency-Key is still being processed. Retry shortly.');
        }
    }

    /**
     * Record a provider's final answer for a payment, exactly once.
     *
     * The payment row is locked while its status is checked and changed, so
     * a callback delivered twice (or a callback racing the reconciliation
     * job) can't credit the merchant twice. Returns false when the payment
     * had already been decided; the caller just acknowledges.
     *
     * @param  'success'|'failed'|'abandoned'|'review'  $outcome
     * @param  array<string, mixed>  $details  provider facts to keep on the payment (receipt, payer phone, reason)
     */
    public function resolve(Payment $payment, string $outcome, array $details = []): bool
    {
        return $this->transition($payment, self::OPEN_STATUSES, $outcome, $details);
    }

    /**
     * An operator's decision on a payment held for review (money arrived,
     * but not as asked): credit it after all, or reject it (the operator
     * returns the customer's money outside the platform).
     */
    public function decideReview(Payment $payment, bool $credit, string $note): bool
    {
        return $this->transition($payment, ['review'], $credit ? 'success' : 'failed', ['review_decision' => $note]);
    }

    /**
     * Move a payment from one of the $from statuses to its outcome, exactly
     * once, posting the ledger lines that go with it.
     *
     * @param  list<string>  $from
     * @param  array<string, mixed>  $details
     */
    private function transition(Payment $payment, array $from, string $outcome, array $details): bool
    {
        if (! in_array($outcome, self::OUTCOMES, true)) {
            throw new \InvalidArgumentException("Unknown payment outcome [{$outcome}].");
        }

        $resolved = DB::transaction(function () use ($payment, $from, $outcome, $details): ?Payment {
            $locked = Payment::with('merchant')->whereKey($payment->id)->lockForUpdate()->first();

            if ($locked === null || ! in_array($locked->status, $from, true)) {
                return null;
            }

            $locked->update([
                'status' => $outcome,
                // When the money arrived: settlement timing (T+1) runs on it.
                'paid_at' => $outcome === 'success' ? now() : null,
                'meta' => [...($locked->meta ?? []), ...array_filter($details, fn ($v): bool => $v !== null)],
            ]);

            $suspense = "{$locked->provider}_suspense";
            if ($outcome === 'success') {
                if ($locked->payment_link_id !== null) {
                    PaymentLink::whereKey($locked->payment_link_id)->increment('uses');
                }

                // Customer stats count real money only.
                if ($locked->livemode && $locked->customer_id !== null) {
                    Customer::whereKey($locked->customer_id)->incrementEach([
                        'payments_count' => 1,
                        'lifetime_spend' => $locked->amount,
                    ]);
                }

                $this->ledger->post($locked->merchant, $locked, [
                    ['account' => $suspense, 'debit' => $locked->amount, 'narration' => "Release {$locked->reference}"],
                    ['account' => 'merchant_balance', 'credit' => $locked->net_amount, 'narration' => "Net settlement {$locked->reference}"],
                    ['account' => 'revenue_fees', 'credit' => $locked->fee_amount, 'narration' => "Fee revenue {$locked->reference}"],
                ], $locked->currency);
            } elseif ($outcome !== 'review') {
                // No money came: reverse the expectation posted at initialization.
                $this->ledger->post($locked->merchant, $locked, [
                    ['account' => $suspense, 'debit' => $locked->amount, 'narration' => "Reverse {$locked->reference} ({$outcome})"],
                    ['account' => 'clearing', 'credit' => $locked->amount, 'narration' => "Reverse {$locked->reference} ({$outcome})"],
                ], $locked->currency);
            }

            return $locked;
        });

        if ($resolved === null) {
            return false;
        }

        $event = match ($outcome) {
            'success' => 'payment.success',
            'review' => 'payment.review',
            default => 'payment.failed',
        };
        $this->webhooks->broadcast($resolved->merchant, $event, $this->webhookPayload($resolved));

        if ($outcome === 'review') {
            Log::critical("Payment {$resolved->reference} needs review: ".($details['review_reason'] ?? 'unknown reason'));
        }

        return true;
    }

    /**
     * What merchants receive in payment webhooks.
     *
     * @return array<string, mixed>
     */
    public function webhookPayload(Payment $payment): array
    {
        return [
            'id' => 'pay_'.$payment->id,
            'reference' => $payment->reference,
            'status' => $payment->status,
            'amount' => $payment->amount,
            'fee_amount' => $payment->fee_amount,
            'net_amount' => $payment->net_amount,
            'currency' => $payment->currency,
            'provider' => $payment->provider,
            'receipt' => $payment->meta['receipt'] ?? null,
            'livemode' => (bool) $payment->livemode,
        ];
    }

    /**
     * Record the payment, then ask the provider to collect it.
     *
     * The provider call happens after the transaction commits: a slow
     * provider must never hold a database transaction (and its locks) open.
     *
     * @param  array{amount: int, currency?: string, email?: string, phone?: string, reference?: string, payment_method?: string, callback_url?: string, customer_id?: int, payment_link_id?: int, description?: string, defer?: bool}  $data
     * @return array{payment: Payment, replayed: bool}
     */
    private function create(Merchant $merchant, array $data, ?string $idempotencyKey, bool $livemode): array
    {
        $payment = DB::transaction(function () use ($merchant, $data, $idempotencyKey, $livemode): Payment {
            $amount = $data['amount'];
            $provider = $data['payment_method'] ?? 'mpesa';
            $fee = $this->fees->forAmount($amount, $provider);

            // Paystack-style: a payer's email makes (or finds) the customer.
            $customerId = $data['customer_id'] ?? (isset($data['email'])
                ? Customer::createOrFirst(
                    ['merchant_id' => $merchant->id, 'email' => strtolower($data['email'])],
                    ['phone' => $data['phone'] ?? null, 'first_seen' => now()->toDateString(), 'payments_count' => 0, 'lifetime_spend' => 0],
                )->id
                : null);

            $payment = Payment::create([
                'merchant_id' => $merchant->id,
                'livemode' => $livemode,
                'customer_id' => $customerId,
                'payment_link_id' => $data['payment_link_id'] ?? null,
                'reference' => $data['reference'] ?? 'ORDER-'.strtoupper(Str::random(6)),
                'access_code' => Str::random(24),
                'amount' => $amount,
                'fee_amount' => $fee,
                'net_amount' => $amount - $fee,
                'currency' => $data['currency'] ?? 'KES',
                'provider' => $provider,
                'status' => 'pending',
                'checkout_url' => null,
                'idempotency_key' => $idempotencyKey,
                // The phone is who MpesaDriver sends the STK push to.
                'meta' => [
                    'email' => $data['email'] ?? null,
                    'phone' => $data['phone'] ?? null,
                    'callback_url' => $data['callback_url'] ?? null,
                    'description' => $data['description'] ?? null,
                ],
            ]);

            $this->ledger->post($merchant, $payment, [
                ['account' => 'clearing', 'debit' => $amount, 'narration' => "Clearing for {$payment->reference}"],
                ['account' => "{$provider}_suspense", 'credit' => $amount, 'narration' => "Provider suspense for {$payment->reference}"],
            ], $payment->currency);

            if ($idempotencyKey) {
                IdempotencyKey::create([
                    'merchant_id' => $merchant->id,
                    'key' => $idempotencyKey,
                    'request_hash' => hash('sha256', json_encode($data)),
                    'response_code' => 201,
                    'response_body' => ['payment_id' => $payment->id, 'reference' => $payment->reference],
                ]);
            }

            return $payment;
        });

        // Deferred: recorded only; the customer picks how to pay on the
        // hosted checkout, which prompts them (CheckoutService::charge).
        if ($data['defer'] ?? false) {
            $payment->update(['checkout_url' => $payment->hostedCheckoutUrl()]);

            return ['payment' => $payment->fresh(), 'replayed' => false];
        }

        return ['payment' => $this->dispatch($payment), 'replayed' => false];
    }

    /**
     * Hand a recorded payment to its provider (or the simulator) and keep
     * the provider's reference. A provider that can't be reached fails the
     * payment, so a retry with the same key replays that outcome instead of
     * charging twice.
     */
    public function dispatch(Payment $payment): Payment
    {
        try {
            $this->send($payment);
        } catch (Throwable $e) {
            Log::error("Provider dispatch failed for {$payment->reference}", ['exception' => $e]);
            $this->resolve($payment, 'failed', ['failure' => 'provider_unavailable']);

            abort(502, 'The payment provider could not be reached. The payment was marked failed; start a new one to try again.');
        }

        return $payment->fresh();
    }

    /**
     * Ask the payment's provider to collect it and keep the provider's
     * reference. The checkout URL is the provider's own page when it has one
     * (Pesapal's card page), ICOLINK's hosted checkout otherwise; a payment
     * already on ICOLINK's checkout keeps it, and the customer goes on to
     * the provider's page from there. Throws when the provider can't be
     * reached.
     */
    public function send(Payment $payment): void
    {
        $dispatch = match ($payment->provider) {
            'airtel' => $this->airtel->charge($payment),
            'card' => $this->card->charge($payment),
            default => $this->mpesa->charge($payment),
        };

        $providerUrl = $dispatch['checkout_url'] ?? null;
        $payment->update([
            'provider_reference' => $dispatch['provider_reference'] ?? null,
            'checkout_url' => ($payment->meta['via_checkout'] ?? false) ? $payment->hostedCheckoutUrl() : ($providerUrl ?? $payment->hostedCheckoutUrl()),
            'meta' => [...($payment->meta ?? []), 'provider_url' => $providerUrl],
        ]);
    }

    /**
     * Return the stored response when an idempotency key repeats.
     *
     * @return array{payment: Payment, replayed: bool}|null
     */
    private function replay(Merchant $merchant, array $data, string $idempotencyKey): ?array
    {
        $hash = hash('sha256', json_encode($data));

        $record = IdempotencyKey::where('merchant_id', $merchant->id)
            ->where('key', $idempotencyKey)
            ->first();

        if (! $record) {
            return null;
        }

        if ($record->request_hash !== $hash) {
            abort(422, 'Idempotency key already used with a different payload.');
        }

        $payment = Payment::where('merchant_id', $merchant->id)
            ->where('idempotency_key', $idempotencyKey)
            ->latest()
            ->first();

        if (! $payment) {
            return null;
        }

        return ['payment' => $payment, 'replayed' => true];
    }
}
