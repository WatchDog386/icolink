<?php

namespace App\Services;

use App\Models\Merchant;
use App\Models\Payment;
use App\Services\Payments\AirtelDriver;
use App\Services\Payments\CardDriver;
use App\Services\Payments\MpesaDriver;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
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

    /** Whether a prompt was sent recently enough that the customer may still be answering it. */
    public function awaitingCustomer(Payment $payment): bool
    {
        $at = $payment->meta['prompted_at'] ?? null;

        return $payment->status === 'pending'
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

            $locked->update([
                'provider_reference' => null,
                'meta' => [
                    ...($locked->meta ?? []),
                    'prompted_at' => null,
                    'last_attempt' => ['channel' => $locked->provider, 'reason' => $reason, 'at' => now()->toISOString()],
                ],
            ]);
        });
    }
}
