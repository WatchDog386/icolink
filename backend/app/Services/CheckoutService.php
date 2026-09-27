<?php

namespace App\Services;

use App\Models\Merchant;
use App\Models\Payment;
use App\Services\Payments\AirtelDriver;
use App\Services\Payments\CardDriver;
use App\Services\Payments\MpesaDriver;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Throwable;

/**
 * TrioPay's hosted checkout: the page a customer pays on, for a payment a
 * business started without choosing how it's paid, or one made through a
 * payment link.
 *
 * The customer picks the channel there. The business's payment settings
 * decide which channels are offered and who pays the fee. A declined or
 * unanswered prompt doesn't end the payment: the customer can try again
 * (with another channel, too) until it is paid or abandoned.
 */
class CheckoutService
{
    /** An M-Pesa or Airtel prompt stops being payable on the phone after about a minute. */
    public const PROMPT_SECONDS = 90;

    /** @var list<string> */
    public const CHANNELS = ['mpesa', 'airtel', 'card'];

    private const LABELS = ['mpesa' => 'M-Pesa', 'airtel' => 'Airtel Money', 'card' => 'Pesapal'];

    /** How often the checkout page may ask a provider about a payment. */
    private const SYNC_SECONDS = 10;

    public function __construct(
        private PaymentService $payments,
        private LedgerService $ledger,
        private FeeService $fees,
        private MpesaDriver $mpesa,
        private AirtelDriver $airtel,
        private CardDriver $card,
    ) {}

    /**
     * The channels this business offers for a payment in this currency and
     * mode: switched on in its payment settings, able to take the currency,
     * and able to complete a payment in this mode.
     *
     * @return list<string>
     */
    public function channels(Merchant $merchant, string $currency, bool $livemode): array
    {
        $settings = $merchant->allSettings()['collections'];

        return array_values(array_filter(self::CHANNELS, function (string $channel) use ($settings, $currency, $livemode): bool {
            // Mobile money is shillings only; cards take dollars too once the business allows them.
            $currencies = $channel === 'card' && $settings['usd'] ? ['KES', 'USD'] : ['KES'];

            return (bool) ($settings[$channel] ?? false)
                && in_array($currency, $currencies, true)
                && match ($channel) {
                    'airtel' => $this->airtel->available($livemode),
                    'card' => $this->card->available($livemode),
                    default => $this->mpesa->available($livemode),
                };
        }));
    }

    /**
     * What the customer pays through a channel, and how it splits: the fee
     * comes out of what the business receives, or is added to what the
     * customer pays when the business passes it on.
     *
     * @return array{amount: int, fee: int, net: int}
     */
    public function quote(Merchant $merchant, int $base, string $channel): array
    {
        $fee = $this->fees->forAmount($base, $channel);

        return $merchant->setting('collections.feeBearer') === 'customer'
            ? ['amount' => $base + $fee, 'fee' => $fee, 'net' => $base]
            : ['amount' => $base, 'fee' => $fee, 'net' => $base - $fee];
    }

    /** The amount the business asked for, before any fee passed on to the customer. */
    public function baseAmount(Payment $payment): int
    {
        return (int) ($payment->meta['base_amount'] ?? $payment->amount);
    }

    /**
     * Whether a phone prompt was sent recently enough that the customer may
     * still be answering it. A card customer is on the card page instead,
     * and can come back and choose again at any time.
     */
    public function awaitingCustomer(Payment $payment): bool
    {
        $at = $payment->meta['prompted_at'] ?? null;

        return $payment->status === 'pending'
            && $payment->provider !== 'card'
            && $payment->provider_reference !== null
            && $at !== null
            && CarbonImmutable::parse($at)->addSeconds(self::PROMPT_SECONDS)->isFuture();
    }

    /**
     * Ask the customer to pay through the channel they chose: an M-Pesa or
     * Airtel prompt to their phone, or the card checkout.
     */
    public function charge(Payment $payment, string $channel, ?string $phone): Payment
    {
        $merchant = $payment->merchant;
        if (! in_array($channel, $this->channels($merchant, $payment->currency, (bool) $payment->livemode), true)) {
            throw ValidationException::withMessages(['channel' => 'This business doesn\'t take that payment method.']);
        }
        if ($channel !== 'card' && $phone === null) {
            throw ValidationException::withMessages(['phone' => 'Enter the phone number to send the payment prompt to.']);
        }

        $payment = DB::transaction(function () use ($payment, $channel, $phone): Payment {
            $locked = Payment::with('merchant')->whereKey($payment->id)->lockForUpdate()->firstOrFail();

            abort_unless($locked->status === 'pending', 409, 'This payment has already been completed.');
            abort_if($this->awaitingCustomer($locked), 409, 'We\'ve just sent a prompt. Check your phone, or try again in a minute if it didn\'t arrive.');

            $base = $this->baseAmount($locked);
            $quote = $this->quote($locked->merchant, $base, $channel);

            if ($channel !== $locked->provider || $quote['amount'] !== $locked->amount) {
                // Move the expected money to the new channel, at the new amount.
                $this->ledger->post($locked->merchant, $locked, [
                    ['account' => "{$locked->provider}_suspense", 'debit' => $locked->amount, 'narration' => "Checkout moved {$locked->reference} to {$channel}"],
                    ['account' => 'clearing', 'credit' => $locked->amount, 'narration' => "Checkout moved {$locked->reference} to {$channel}"],
                    ['account' => 'clearing', 'debit' => $quote['amount'], 'narration' => "Clearing for {$locked->reference}"],
                    ['account' => "{$channel}_suspense", 'credit' => $quote['amount'], 'narration' => "Provider suspense for {$locked->reference}"],
                ], $locked->currency);
            }

            // A prompt that expired unanswered: kept, so money paid through
            // it late still finds this payment (the Daraja callback).
            $earlier = $locked->meta['earlier_prompts'] ?? [];
            if ($locked->provider_reference !== null && ! str_starts_with($locked->provider_reference, 'sim_')) {
                $earlier[] = $locked->provider_reference;
            }

            $locked->update([
                'provider' => $channel,
                'provider_reference' => null,
                'amount' => $quote['amount'],
                'fee_amount' => $quote['fee'],
                'net_amount' => $quote['net'],
                'meta' => [
                    ...($locked->meta ?? []),
                    'base_amount' => $base,
                    'phone' => $channel === 'card' ? ($locked->meta['phone'] ?? null) : $phone,
                    'via_checkout' => true,
                    'prompted_at' => now()->toISOString(),
                    'last_attempt' => null,
                    'earlier_prompts' => $earlier,
                ],
            ]);

            return $locked;
        });

        try {
            $this->payments->send($payment);
        } catch (Throwable $e) {
            report($e);
            $this->decline($payment, 'We couldn\'t reach the payment provider.');

            abort(502, 'We couldn\'t reach the payment provider. Try again in a moment.');
        }

        return $payment->fresh();
    }

    /**
     * A payment attempt the customer declined, or that didn't go through.
     * On the hosted checkout the payment stays open, so the customer can try
     * again; a payment the business prompted directly (API) has failed.
     *
     * @param  array<string, mixed>  $details
     */
    public function decline(Payment $payment, string $reason, array $details = []): void
    {
        if (! ($payment->meta['via_checkout'] ?? false)) {
            $this->payments->resolve($payment, 'failed', [...$details, 'failure' => $details['failure'] ?? $reason]);

            return;
        }

        DB::transaction(function () use ($payment, $reason): void {
            $locked = Payment::whereKey($payment->id)->lockForUpdate()->first();
            if ($locked === null || $locked->status !== 'pending') {
                return;
            }

            // Kept, so a provider that changes its mind (or money paid late)
            // still finds this payment.
            $earlier = $locked->meta['earlier_prompts'] ?? [];
            if ($locked->provider_reference !== null && ! str_starts_with($locked->provider_reference, 'sim_')) {
                $earlier[] = $locked->provider_reference;
            }

            $locked->update([
                'provider_reference' => null,
                'meta' => [
                    ...($locked->meta ?? []),
                    'prompted_at' => null,
                    'last_attempt' => ['channel' => $locked->provider, 'reason' => $reason, 'at' => now()->toISOString()],
                    'earlier_prompts' => array_values(array_unique($earlier)),
                ],
            ]);
        });
    }

    /**
     * Record what Airtel or Pesapal said became of an attempt: asked by us
     * after their callback, on the checkout page, or by reconciliation.
     *
     * An attempt the customer has since replaced (they tried again) that
     * turns out paid is held for review, as is money that doesn't match
     * what was asked. Returns whether the payment changed.
     *
     * @param  array{outcome: 'success'|'failed', receipt?: ?string, paid_amount?: int, currency?: ?string, method?: ?string, reason?: ?string, reversed?: bool}  $answer
     * @param  array<string, mixed>  $details  more facts to keep on the payment
     */
    public function settle(Payment $payment, string $reference, array $answer, array $details = []): bool
    {
        $payment = $payment->fresh() ?? $payment;
        $earlier = $payment->provider_reference !== $reference;
        $label = self::LABELS[$payment->provider] ?? $payment->provider;

        if ($answer['outcome'] !== 'success') {
            if (($answer['reversed'] ?? false) && $payment->status === 'success') {
                Log::critical("{$label} reversed {$payment->reference} ({$reference}) after it was credited; recover the money from the business.");
            }
            // An earlier attempt failing changes nothing: the customer has already tried again.
            if ($earlier || $payment->status !== 'pending') {
                return false;
            }
            $this->decline($payment, $answer['reason'] ?? 'The payment was not completed.', [...$details, 'result_desc' => $answer['reason'] ?? null]);

            return true;
        }

        $paid = $answer['paid_amount'] ?? null;
        $currency = $answer['currency'] ?? $payment->currency;
        $review = match (true) {
            $earlier => "Paid through an earlier {$label} attempt ({$reference}) after the customer had tried again",
            $paid !== null && ($paid !== $payment->amount || $currency !== $payment->currency) => "{$label} reported {$currency} {$paid}, expected {$payment->currency} {$payment->amount}",
            default => null,
        };

        $resolved = $this->payments->resolve($payment, $review === null ? 'success' : 'review', [
            ...$details,
            'receipt' => $answer['receipt'] ?? null,
            'paid_amount' => $paid,
            'paid_with' => $answer['method'] ?? null,
            'review_reason' => $review,
        ]);

        // Not a repeat of the answer that decided it: the customer paid a
        // payment that was already paid (or abandoned), and needs their
        // money back.
        if (! $resolved && ($payment->fresh()->meta['receipt'] ?? null) !== ($answer['receipt'] ?? null)) {
            Log::critical("{$label} payment {$reference} for {$payment->reference} arrived after the payment was decided; refund the customer.", [
                'receipt' => $answer['receipt'] ?? null,
                'amount' => $paid,
            ]);
        }

        return $resolved;
    }

    /**
     * Ask Airtel or Pesapal about a payment the customer is waiting on, at
     * most every SYNC_SECONDS. Their notifications can lag, and a customer
     * back from Pesapal's page shouldn't wait for reconciliation.
     */
    public function refresh(Payment $payment): Payment
    {
        $driver = match ($payment->provider) {
            'airtel' => $this->airtel,
            'card' => $this->card,
            default => null,
        };

        if ($driver === null || $payment->status !== 'pending' || $payment->provider_reference === null
            || ! Cache::add("checkout:refresh:{$payment->id}", true, self::SYNC_SECONDS)) {
            return $payment;
        }

        try {
            $answer = $driver->query($payment);
            if ($answer !== null) {
                $this->settle($payment, $payment->provider_reference, $answer);
            }
        } catch (Throwable $e) {
            report($e);
        }

        return $payment->fresh(['merchant', 'customer', 'paymentLink']) ?? $payment;
    }
}
