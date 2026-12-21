<?php

namespace App\Services\Payments;

use App\Models\Payment;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Card payments through Pesapal (API 3.0), a CBK-licensed processor.
 *
 * The customer enters their card on Pesapal's own page, so card numbers
 * never reach ICOLINK or the business: we only see the outcome.
 *
 * Credentials belong to one mode, as with M-Pesa: sandbox keys
 * (PESAPAL_ENV=sandbox) serve test-mode payments, production keys serve
 * live payments. Any other combination runs the simulator.
 *
 * Pesapal's notification (IPN) only names an order. What became of it is
 * always asked of Pesapal, amount included, so a forged IPN moves nothing.
 */
class CardDriver
{
    /** Pesapal tokens last five minutes. */
    private const TOKEN_TTL = 240;

    /** Seconds to connect to Pesapal, and to wait for its answer. */
    private const CONNECT_TIMEOUT = 5;

    private const TIMEOUT = 15;

    /**
     * Whether cards can be taken in this mode: test mode always can
     * (Pesapal's sandbox, or the simulator); live mode needs production
     * keys, or the payment could never be completed.
     */
    public function available(bool $livemode): bool
    {
        return ! $livemode || $this->connected(true);
    }

    /** Whether this payment talks to Pesapal, or to the simulator. */
    public function usesPesapal(Payment $payment): bool
    {
        return $this->connected((bool) $payment->livemode);
    }

    /**
     * Open a Pesapal order and return the page the customer pays on. Pesapal
     * sends them back to ICOLINK's checkout afterwards.
     *
     * @return array{status: string, provider_reference: ?string, checkout_url: ?string}
     */
    public function charge(Payment $payment): array
    {
        if (! $this->usesPesapal($payment)) {
            Log::info("Card simulator: checkout session queued for {$payment->reference}");

            return ['status' => 'pending', 'provider_reference' => null, 'checkout_url' => null];
        }

        $order = $this->send($this->request()->post($this->base().'/api/Transactions/SubmitOrderRequest', [
            // Pesapal wants a new id per order, and a customer may try a card more than once.
            'id' => Str::limit($payment->reference, 40, '').'-'.Str::lower(Str::random(8)),
            'currency' => $payment->currency,
            'amount' => round($payment->amount / 100, 2),
            'description' => Str::limit((string) ($payment->meta['description'] ?? "Payment {$payment->reference}"), 100, ''),
            'callback_url' => $payment->hostedCheckoutUrl(),
            'notification_id' => $this->ipnId(),
            // Pesapal needs an email or a phone to send its receipt to.
            'billing_address' => array_filter([
                'email_address' => $payment->meta['email'] ?? $payment->customer?->email,
                'phone_number' => $payment->meta['phone'] ?? null,
                'country_code' => 'KE',
            ]),
        ]));

        return [
            'status' => 'pending',
            'provider_reference' => (string) $order['order_tracking_id'],
            'checkout_url' => (string) $order['redirect_url'],
        ];
    }

    /**
     * Ask Pesapal what became of an order.
     *
     * @return array{outcome: 'success'|'failed', receipt?: ?string, paid_amount?: int, currency?: ?string, method?: ?string, reason?: ?string, reversed?: bool}|null null while the customer hasn't paid, or when Pesapal can't say
     */
    public function query(Payment $payment, ?string $reference = null): ?array
    {
        $reference ??= $payment->provider_reference;
        if (! $this->usesPesapal($payment) || $reference === null) {
            return null;
        }

        $response = $this->request()->get($this->base().'/api/Transactions/GetTransactionStatus', ['orderTrackingId' => $reference]);
        if ($response->failed()) {
            return null;
        }

        $status = (array) $response->json();

        // 1 completed, 2 failed, 3 reversed; 0 (invalid) is what an order
        // nobody has paid yet looks like.
        return match ((int) ($status['status_code'] ?? 0)) {
            1 => [
                'outcome' => 'success',
                'receipt' => isset($status['confirmation_code']) ? (string) $status['confirmation_code'] : null,
                'paid_amount' => (int) round(((float) ($status['amount'] ?? 0)) * 100),
                'currency' => isset($status['currency']) ? (string) $status['currency'] : null,
                'method' => isset($status['payment_method']) ? (string) $status['payment_method'] : null,
            ],
            2 => ['outcome' => 'failed', 'reason' => (string) (($status['description'] ?? '') ?: 'The card payment was declined.')],
            3 => ['outcome' => 'failed', 'reason' => 'The card payment was reversed.', 'reversed' => true],
            default => null,
        };
    }

    private function connected(bool $livemode): bool
    {
        $configured = config('services.pesapal.consumer_key') && config('services.pesapal.consumer_secret');

        return $configured && $livemode === (config('services.pesapal.env') === 'production');
    }

    private function base(): string
    {
        return config('services.pesapal.env') === 'production'
            ? 'https://pay.pesapal.com/v3'
            : 'https://cybqa.pesapal.com/pesapalv3';
    }

    private function request(): PendingRequest
    {
        return Http::withToken($this->token())
            ->acceptJson()
            ->connectTimeout(self::CONNECT_TIMEOUT)
            ->timeout(self::TIMEOUT);
    }

    private function tokenKey(): string
    {
        return 'pesapal:token:'.sha1($this->base().config('services.pesapal.consumer_key'));
    }

    private function token(): string
    {
        return Cache::remember($this->tokenKey(), self::TOKEN_TTL, fn (): string => (string) $this->send(
            Http::acceptJson()
                ->connectTimeout(self::CONNECT_TIMEOUT)
                ->timeout(self::TIMEOUT)
                ->post($this->base().'/api/Auth/RequestToken', [
                    'consumer_key' => (string) config('services.pesapal.consumer_key'),
                    'consumer_secret' => (string) config('services.pesapal.consumer_secret'),
                ]),
        )['token']);
    }

    /**
     * The id Pesapal knows our IPN URL by: configured, or registered once
     * and remembered.
     */
    private function ipnId(): string
    {
        $configured = (string) config('services.pesapal.ipn_id');
        if ($configured !== '') {
            return $configured;
        }

        $url = $this->ipnUrl();

        return Cache::rememberForever('pesapal:ipn:'.sha1($this->base().$url), fn (): string => (string) $this->send(
            $this->request()->post($this->base().'/api/URLSetup/RegisterIPN', ['url' => $url, 'ipn_notification_type' => 'POST']),
        )['ipn_id']);
    }

    private function ipnUrl(): string
    {
        $url = (string) (config('services.pesapal.ipn_url') ?: rtrim((string) config('app.url'), '/').'/api/v1/callbacks/card');
        $token = (string) config('services.pesapal.ipn_token');

        return $token === '' ? $url : $url.(str_contains($url, '?') ? '&' : '?').'token='.urlencode($token);
    }

    /**
     * Pesapal answers 200 with an error object when it refuses a request,
     * so that is checked too.
     *
     * @return array<string, mixed>
     */
    private function send(Response $response): array
    {
        try {
            $body = (array) $response->throw()->json();
        } catch (RequestException $e) {
            // A revoked or expired token: drop it so the next call gets a new one.
            if ($e->response->status() === 401) {
                Cache::forget($this->tokenKey());
            }
            throw $e;
        }

        $error = (array) ($body['error'] ?? []);
        if (($error['message'] ?? null) || ($error['code'] ?? null)) {
            throw new RuntimeException('Pesapal refused the request: '.($error['message'] ?? $error['code']));
        }

        return $body;
    }
}
