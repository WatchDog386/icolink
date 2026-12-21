<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\PaymentLink;
use App\Services\CheckoutService;
use App\Services\PaymentService;
use App\Support\Msisdn;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * ICOLINK's hosted checkout and payment links: public pages, no login. A
 * payment is found by its access code (the unguessable part of its
 * checkout URL), a link by its public id.
 */
class CheckoutController extends Controller
{
    public function __construct(private CheckoutService $checkout) {}

    /**
     * The checkout page polls this while the customer answers a prompt or
     * returns from the card page, so the provider is asked too (throttled).
     */
    public function show(string $code): JsonResponse
    {
        return response()->json(['data' => $this->payload($this->checkout->refresh($this->payment($code)))]);
    }

    /**
     * Prompt the customer through the channel they chose. The phone is the
     * one on the payment unless they give another.
     */
    public function charge(Request $request, string $code): JsonResponse
    {
        $payment = $this->payment($code);
        $this->ensureOpen($payment->merchant, (bool) $payment->livemode);

        $data = $request->validate([
            'channel' => ['required', Rule::in(CheckoutService::CHANNELS)],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        $phone = $this->phone($data['phone'] ?? null) ?? ($payment->meta['phone'] ?? null);
        $payment = $this->checkout->charge($payment, $data['channel'], $data['channel'] === 'card' ? null : $phone);

        return response()->json(['data' => $this->payload($payment)]);
    }

    /**
     * Test mode only: answer the prompt as the customer would (ICOLINK has
     * no real phone to ring in test mode).
     */
    public function simulate(Request $request, string $code, PaymentService $payments): JsonResponse
    {
        $payment = $this->payment($code);
        abort_if($payment->livemode, 403, 'Only test payments can be simulated.');
        abort_unless($payment->status === 'pending' && ($payment->meta['prompted_at'] ?? null) !== null, 409, 'Choose how to pay first.');

        $data = $request->validate(['outcome' => ['required', 'in:success,failed']]);

        if ($data['outcome'] === 'success') {
            $payments->resolve($payment, 'success', ['receipt' => 'TEST'.strtoupper(Str::random(7)), 'simulated' => true]);
        } else {
            $this->checkout->decline($payment, 'You declined the test payment.', ['simulated' => true]);
        }

        return response()->json(['data' => $this->payload($payment->fresh())]);
    }

    public function link(string $id): JsonResponse
    {
        $link = PaymentLink::with('merchant')->where('public_id', $id)->firstOrFail();
        $merchant = $link->merchant;
        $closed = match (true) {
            ! $link->isOpen() => $link->status === 'active' ? 'This payment link has expired.' : 'This payment link is no longer taking payments.',
            $link->livemode && $merchant->status !== 'active' => 'This business can\'t take payments right now.',
            default => null,
        };
        $channels = $this->checkout->channels($merchant, $link->currency, $link->livemode);

        return response()->json(['data' => [
            'id' => $link->public_id,
            'title' => $link->title,
            'description' => $link->description,
            'amount' => $link->amount,
            'currency' => $link->currency,
            'merchant' => $this->merchant($merchant),
            'channels' => $channels,
            'quotes' => $this->quotes($merchant, $link->amount, $channels),
            'fee_bearer' => $merchant->setting('collections.feeBearer'),
            'livemode' => $link->livemode,
            'closed' => $closed ?? ($channels === [] ? 'This business can\'t take payments right now.' : null),
        ]]);
    }

    /**
     * Pay through a link: records the payment, prompts the customer, and
     * answers with the payment's checkout (where the customer waits for the
     * prompt, and can try again).
     */
    public function payLink(Request $request, string $id, PaymentService $payments): JsonResponse
    {
        $link = PaymentLink::with('merchant')->where('public_id', $id)->firstOrFail();
        abort_unless($link->isOpen(), 410, 'This payment link is no longer taking payments.');
        $this->ensureOpen($link->merchant, $link->livemode);

        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'channel' => ['required', Rule::in(CheckoutService::CHANNELS)],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);
        $phone = $this->phone($data['phone'] ?? null);

        // Checked before anything is recorded, so a refused attempt leaves no payment behind.
        if (! in_array($data['channel'], $this->checkout->channels($link->merchant, $link->currency, $link->livemode), true)) {
            throw ValidationException::withMessages(['channel' => 'This business doesn\'t take that payment method.']);
        }
        if ($data['channel'] !== 'card' && $phone === null) {
            throw ValidationException::withMessages(['phone' => 'Enter the phone number to send the payment prompt to.']);
        }

        // The page sends a key per attempt, so a double click or a retried
        // request records one payment, not two.
        $result = $payments->initialize($link->merchant, [
            'amount' => $link->amount,
            'currency' => $link->currency,
            'email' => $data['email'],
            'phone' => $phone,
            'payment_method' => $data['channel'],
            'payment_link_id' => $link->id,
            'description' => $link->title,
            'defer' => true,
        ], $request->header('Idempotency-Key') ? 'link:'.$link->public_id.':'.$request->header('Idempotency-Key') : null, $link->livemode);

        $payment = $result['payment'];
        if (! $result['replayed']) {
            $payment = $this->checkout->charge($payment, $data['channel'], $data['channel'] === 'card' ? null : $phone);
        }

        return response()->json(['data' => $this->payload($payment)], $result['replayed'] ? 200 : 201);
    }

    private function payment(string $code): Payment
    {
        return Payment::with(['merchant', 'customer', 'paymentLink'])->where('access_code', $code)->firstOrFail();
    }

    /** Live money only for an approved business. */
    private function ensureOpen(Merchant $merchant, bool $livemode): void
    {
        abort_if($livemode && $merchant->status !== 'active', 403, 'This business can\'t take payments right now.');
    }

    private function phone(?string $phone): ?string
    {
        if ($phone === null || trim($phone) === '') {
            return null;
        }

        return Msisdn::normalize($phone)
            ?? throw ValidationException::withMessages(['phone' => 'Enter a Kenyan mobile number, like 0712 345 678.']);
    }

    /** @return array<string, mixed> */
    private function payload(Payment $payment): array
    {
        $merchant = $payment->merchant;
        $base = $this->checkout->baseAmount($payment);
        $open = $payment->status === 'pending';
        $channels = $open ? $this->checkout->channels($merchant, $payment->currency, (bool) $payment->livemode) : [];
        $callback = $payment->meta['callback_url'] ?? null;

        return [
            'code' => $payment->access_code,
            'reference' => $payment->reference,
            // pending, success, failed, abandoned, or review (paid, being confirmed).
            'status' => $payment->status,
            'amount' => $payment->amount,
            'base_amount' => $base,
            'currency' => $payment->currency,
            'description' => $payment->meta['description'] ?? $payment->paymentLink?->title,
            'merchant' => $this->merchant($merchant),
            'email' => $payment->customer?->email ?? ($payment->meta['email'] ?? null),
            'phone' => Msisdn::mask($payment->meta['phone'] ?? null),
            'channel' => $payment->provider,
            'channels' => $channels,
            'quotes' => $this->quotes($merchant, $base, $channels),
            'fee_bearer' => $merchant->setting('collections.feeBearer'),
            // A prompt is out and the customer may still be answering it.
            'awaiting' => $this->checkout->awaitingCustomer($payment),
            // Pesapal's page, where a card customer enters their card.
            'card_url' => $open && $payment->provider === 'card' && $payment->provider_reference !== null
                ? ($payment->meta['provider_url'] ?? null)
                : null,
            'prompted_at' => $payment->meta['prompted_at'] ?? null,
            'last_attempt' => $payment->meta['last_attempt'] ?? null,
            'receipt' => $payment->meta['receipt'] ?? null,
            'paid_at' => $payment->paid_at?->toISOString(),
            'livemode' => (bool) $payment->livemode,
            'redirect_url' => $callback ? $callback.(str_contains($callback, '?') ? '&' : '?').'reference='.urlencode($payment->reference) : null,
        ];
    }

    /** @return array<string, mixed> */
    private function merchant(Merchant $merchant): array
    {
        $contact = $merchant->allSettings()['contact'];

        return [
            'name' => $merchant->trading_name,
            'email' => $contact['supportEmail'] ?: $merchant->email,
            'phone' => $contact['supportPhone'] ?: $merchant->phone,
            'website' => $contact['website'] ?: null,
        ];
    }

    /**
     * @param  list<string>  $channels
     * @return array<string, array{amount: int, fee: int, net: int}>
     */
    private function quotes(Merchant $merchant, int $base, array $channels): array
    {
        $quotes = [];
        foreach ($channels as $channel) {
            $quotes[$channel] = $this->checkout->quote($merchant, $base, $channel);
        }

        return $quotes;
    }
}
