<?php

namespace App\Services\Payments;

use App\Models\Payment;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * M-Pesa collections through Safaricom's Daraja API (STK push).
 *
 * Credentials belong to one mode: sandbox credentials (DARAJA_ENV=sandbox)
 * serve test-mode payments, production credentials serve live payments.
 * Any other combination runs the simulator, so development can never charge
 * a real phone and test mode never reaches Safaricom's live system.
 */
class MpesaDriver
{
    /**
     * Daraja access tokens last 3599 seconds. Reuse one for 55 minutes
     * rather than fetching a new one per payment, which doubled every STK
     * push's latency and counted against Safaricom's rate limits.
     */
    private const TOKEN_TTL = 3300;

    /** Seconds to connect to Daraja, and to wait for its answer. */
    private const CONNECT_TIMEOUT = 5;

    private const TIMEOUT = 15;

    /**
     * Dispatch an M-Pesa STK push.
     *
     * @return array{status: string, provider_reference: ?string, checkout_url: ?string}
     */
    public function charge(Payment $payment): array
    {
        if (! $this->usesDaraja($payment)) {
            Log::info("Daraja simulator: STK push queued for {$payment->reference}");

            return ['status' => 'pending', 'provider_reference' => 'sim_'.Str::lower(Str::random(20)), 'checkout_url' => null];
        }

        // Nobody to prompt: leave it pending rather than fetch a token for nothing.
        $phone = $payment->meta['phone'] ?? null;
        if (! $phone) {
            return ['status' => 'pending', 'provider_reference' => null, 'checkout_url' => null];
        }

        $timestamp = now()->format('YmdHis');
        $request = Http::withToken($this->token())
            ->connectTimeout(self::CONNECT_TIMEOUT)
            ->timeout(self::TIMEOUT)
            ->post($this->base().'/mpesa/stkpush/v1/processrequest', [
                'BusinessShortCode' => config('services.daraja.shortcode'),
                'Password' => $this->password($timestamp),
                'Timestamp' => $timestamp,
                'TransactionType' => 'CustomerPayBillOnline',
                'Amount' => (int) round($payment->amount / 100),
                'PartyA' => $phone,
                'PartyB' => config('services.daraja.shortcode'),
                'PhoneNumber' => $phone,
                'CallBackURL' => $this->callbackUrl(),
                'AccountReference' => $payment->reference,
                'TransactionDesc' => "TrioPay {$payment->reference}",
            ]);

        $response = $this->send($request);

        return [
            'status' => 'pending',
            'provider_reference' => $response['CheckoutRequestID'] ?? null,
            'checkout_url' => null,
        ];
    }

    /**
     * Ask Daraja what became of an STK push (STK Push Query), for a payment
     * whose callback never arrived.
     *
     * @return 'success'|'failed'|null null while the customer hasn't answered, or when Daraja can't say
     */
    public function query(Payment $payment): ?string
    {
        if (! $this->usesDaraja($payment) || ! $payment->provider_reference) {
            return null;
        }

        $timestamp = now()->format('YmdHis');
        $response = Http::withToken($this->token())
            ->connectTimeout(self::CONNECT_TIMEOUT)
            ->timeout(self::TIMEOUT)
            ->post($this->base().'/mpesa/stkpushquery/v1/query', [
                'BusinessShortCode' => config('services.daraja.shortcode'),
                'Password' => $this->password($timestamp),
                'Timestamp' => $timestamp,
                'CheckoutRequestID' => $payment->provider_reference,
            ]);

        // Daraja answers 500 "The transaction is being processed" until the
        // customer acts on the prompt.
        if ($response->failed() || $response->json('ResultCode') === null) {
            return null;
        }

        return (string) $response->json('ResultCode') === '0' ? 'success' : 'failed';
    }

    /** Whether this payment talks to Daraja, or to the simulator. */
    public function usesDaraja(Payment $payment): bool
    {
        return $this->connected((bool) $payment->livemode);
    }

    /**
     * Whether M-Pesa can take payments in this mode: test mode always can
     * (Daraja's sandbox, or the simulator); live mode needs production
     * credentials, or the payment could never be completed.
     */
    public function available(bool $livemode): bool
    {
        return ! $livemode || $this->connected(true);
    }

    private function connected(bool $livemode): bool
    {
        $configured = config('services.daraja.consumer_key') && config('services.daraja.consumer_secret')
            && config('services.daraja.shortcode') && config('services.daraja.passkey');

        return $configured && $livemode === (config('services.daraja.env') === 'production');
    }

    /**
     * The callback URL given to Safaricom, carrying the shared secret the
     * callback endpoint checks (DARAJA_CALLBACK_TOKEN).
     */
    private function callbackUrl(): string
    {
        $url = (string) config('services.daraja.callback_url');
        $token = (string) config('services.daraja.callback_token');

        return $token === '' ? $url : $url.(str_contains($url, '?') ? '&' : '?').'token='.urlencode($token);
    }

    private function base(): string
    {
        return config('services.daraja.env') === 'production'
            ? 'https://api.safaricom.co.ke'
            : 'https://sandbox.safaricom.co.ke';
    }

    private function password(string $timestamp): string
    {
        return base64_encode(config('services.daraja.shortcode').config('services.daraja.passkey').$timestamp);
    }

    private function tokenKey(): string
    {
        return 'daraja:token:'.sha1($this->base().config('services.daraja.consumer_key'));
    }

    private function token(): string
    {
        return Cache::remember($this->tokenKey(), self::TOKEN_TTL, fn (): string => (string) Http::withBasicAuth(
            (string) config('services.daraja.consumer_key'),
            (string) config('services.daraja.consumer_secret'),
        )
            ->connectTimeout(self::CONNECT_TIMEOUT)
            ->timeout(self::TIMEOUT)
            ->get($this->base().'/oauth/v1/generate', ['grant_type' => 'client_credentials'])
            ->throw()
            ->json('access_token'));
    }

    /**
     * @return array<string, mixed>
     */
    private function send(Response $response): array
    {
        try {
            return (array) $response->throw()->json();
        } catch (RequestException $e) {
            // A revoked or expired token: drop it so the next call gets a new one.
            if ($e->response->status() === 401) {
                Cache::forget($this->tokenKey());
            }
            throw $e;
        }
    }
}
