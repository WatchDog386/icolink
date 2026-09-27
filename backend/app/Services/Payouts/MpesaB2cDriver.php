<?php

namespace App\Services\Payouts;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

/**
 * Money out to an M-Pesa number through Daraja's B2C API: transfers to
 * recipients and refunds to payers.
 *
 * Daraja answers a B2C request at once with a ConversationID, and posts the
 * outcome later to the result URL (CallbackController::darajaB2cResult).
 * The request carries our own reference as OriginatorConversationID, which
 * is how the result finds its transfer or refund.
 *
 * Like collections, credentials serve one mode: sandbox ones (DARAJA_ENV=
 * sandbox) test mode, production ones live mode.
 */
class MpesaB2cDriver
{
    private const CONNECT_TIMEOUT = 5;

    private const TIMEOUT = 15;

    private const TOKEN_TTL = 3300;

    public function configured(bool $livemode): bool
    {
        return config('services.daraja.consumer_key') && config('services.daraja.consumer_secret')
            && config('services.daraja.b2c_shortcode') && config('services.daraja.b2c_initiator')
            && config('services.daraja.b2c_security_credential')
            && $livemode === (config('services.daraja.env') === 'production');
    }

    /**
     * @return array{status: 'processing'|'failed', reference: ?string, failure: ?string}
     */
    public function send(string $phone, int $amount, string $reference, string $remarks): array
    {
        $response = Http::withToken($this->token())
            ->connectTimeout(self::CONNECT_TIMEOUT)
            ->timeout(self::TIMEOUT)
            ->post($this->base().'/mpesa/b2c/v3/paymentrequest', [
                'OriginatorConversationID' => $reference,
                'InitiatorName' => config('services.daraja.b2c_initiator'),
                'SecurityCredential' => config('services.daraja.b2c_security_credential'),
                'CommandID' => 'BusinessPayment',
                'Amount' => (int) round($amount / 100),
                'PartyA' => config('services.daraja.b2c_shortcode'),
                'PartyB' => $phone,
                'Remarks' => mb_substr($remarks, 0, 100),
                'QueueTimeOutURL' => $this->withToken(url('/api/v1/callbacks/daraja/b2c/timeout')),
                'ResultURL' => $this->withToken(url('/api/v1/callbacks/daraja/b2c/result')),
                'Occasion' => $reference,
            ]);

        if ($response->status() === 401) {
            Cache::forget($this->tokenKey());
        }

        if ($response->failed() || (string) $response->json('ResponseCode') !== '0') {
            return [
                'status' => 'failed',
                'reference' => null,
                'failure' => (string) ($response->json('errorMessage') ?? $response->json('ResponseDescription') ?? 'M-Pesa refused the request.'),
            ];
        }

        return ['status' => 'processing', 'reference' => (string) $response->json('ConversationID'), 'failure' => null];
    }

    private function withToken(string $url): string
    {
        $token = (string) config('services.daraja.callback_token');

        return $token === '' ? $url : $url.'?token='.urlencode($token);
    }

    private function base(): string
    {
        return config('services.daraja.env') === 'production'
            ? 'https://api.safaricom.co.ke'
            : 'https://sandbox.safaricom.co.ke';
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
}
