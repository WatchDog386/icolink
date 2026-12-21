<?php

namespace App\Services\Payments;

use App\Models\Payment;
use App\Support\Msisdn;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Airtel Money collections through Airtel's Open API (a USSD push to the
 * customer's phone).
 *
 * Credentials belong to one mode, as with M-Pesa: UAT credentials
 * (AIRTEL_ENV=sandbox) serve test-mode payments, production credentials
 * serve live payments. Any other combination runs the simulator.
 *
 * Airtel's callback only names a transaction. What became of it is always
 * asked of Airtel (Transaction Enquiry), so a forged callback moves nothing.
 */
class AirtelDriver
{
    /** Seconds to connect to Airtel, and to wait for its answer. */
    private const CONNECT_TIMEOUT = 5;

    private const TIMEOUT = 15;

    /**
     * Whether Airtel Money can take payments in this mode: test mode always
     * can (Airtel's UAT, or the simulator); live mode needs production
     * credentials, or the payment could never be completed.
     */
    public function available(bool $livemode): bool
    {
        return ! $livemode || $this->connected(true);
    }

    /** Whether this payment talks to Airtel, or to the simulator. */
    public function usesAirtel(Payment $payment): bool
    {
        return $this->connected((bool) $payment->livemode);
    }

    /**
     * Send the customer an Airtel Money prompt.
     *
     * @return array{status: string, provider_reference: ?string, checkout_url: ?string}
     */
    public function charge(Payment $payment): array
    {
        if (! $this->usesAirtel($payment)) {
            Log::info("Airtel simulator: collection queued for {$payment->reference}");

            return ['status' => 'pending', 'provider_reference' => null, 'checkout_url' => null];
        }

        // Nobody to prompt: leave it pending rather than fetch a token for nothing.
        $msisdn = Msisdn::normalize($payment->meta['phone'] ?? null);
        if ($msisdn === null) {
            return ['status' => 'pending', 'provider_reference' => null, 'checkout_url' => null];
        }

        // Our id for this attempt: Airtel's callback and enquiry both use it.
        $id = 'TP'.strtoupper(Str::random(18));

        $this->send($this->request()->post($this->base().'/merchant/v1/payments/', [
            'reference' => Str::limit("ICOLINK {$payment->reference}", 64, ''),
            // Airtel takes the number without the country code.
            'subscriber' => ['country' => 'KE', 'currency' => 'KES', 'msisdn' => substr($msisdn, 3)],
            'transaction' => [
                // Airtel Money collects whole shillings.
                'amount' => (int) round($payment->amount / 100),
                'country' => 'KE',
                'currency' => 'KES',
                'id' => $id,
            ],
        ]));

        return ['status' => 'pending', 'provider_reference' => $id, 'checkout_url' => null];
    }

    /**
     * Ask Airtel what became of a collection (Transaction Enquiry).
     *
     * @return array{outcome: 'success'|'failed', receipt?: ?string, reason?: ?string}|null null while the customer hasn't answered, or when Airtel can't say
     */
    public function query(Payment $payment, ?string $reference = null): ?array
    {
        $reference ??= $payment->provider_reference;
        if (! $this->usesAirtel($payment) || $reference === null) {
            return null;
        }

        $response = $this->request()->get($this->base().'/standard/v1/payments/'.rawurlencode($reference));
        if ($response->failed()) {
            return null;
        }

        $transaction = (array) $response->json('data.transaction', []);

        // TS succeeded, TF failed, TE expired; TIP (in progress) and TA
        // (ambiguous) are asked about again later.
        return match ($transaction['status'] ?? null) {
            'TS' => ['outcome' => 'success', 'receipt' => isset($transaction['airtel_money_id']) ? (string) $transaction['airtel_money_id'] : null],
            'TF', 'TE' => ['outcome' => 'failed', 'reason' => (string) ($transaction['message'] ?? 'The Airtel Money payment was not completed.')],
            default => null,
        };
    }

    private function connected(bool $livemode): bool
    {
        $configured = config('services.airtel.client_id') && config('services.airtel.client_secret');

        return $configured && $livemode === (config('services.airtel.env') === 'production');
    }

    private function base(): string
    {
        return config('services.airtel.env') === 'production'
            ? 'https://openapi.airtel.africa'
            : 'https://openapiuat.airtel.africa';
    }

    private function request(): PendingRequest
    {
        return Http::withToken($this->token())
            ->acceptJson()
            ->withHeaders(['X-Country' => 'KE', 'X-Currency' => 'KES'])
            ->connectTimeout(self::CONNECT_TIMEOUT)
            ->timeout(self::TIMEOUT);
    }

    private function tokenKey(): string
    {
        return 'airtel:token:'.sha1($this->base().config('services.airtel.client_id'));
    }

    /** Airtel tokens are short-lived (minutes): reuse one until just before it expires. */
    private function token(): string
    {
        $token = Cache::get($this->tokenKey());
        if (is_string($token) && $token !== '') {
            return $token;
        }

        $response = Http::acceptJson()
            ->connectTimeout(self::CONNECT_TIMEOUT)
            ->timeout(self::TIMEOUT)
            ->post($this->base().'/auth/oauth2/token', [
                'client_id' => (string) config('services.airtel.client_id'),
                'client_secret' => (string) config('services.airtel.client_secret'),
                'grant_type' => 'client_credentials',
            ])
            ->throw();

        $token = (string) $response->json('access_token');
        Cache::put($this->tokenKey(), $token, max(1, (int) $response->json('expires_in', 180) - 30));

        return $token;
    }

    /**
     * Airtel can answer 200 and still refuse the request, so its own
     * success flag is checked too.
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

        if (($body['status']['success'] ?? false) !== true) {
            throw new RuntimeException('Airtel refused the collection: '.($body['status']['message'] ?? 'no reason given'));
        }

        return $body;
    }
}
