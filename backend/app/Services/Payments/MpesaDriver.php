<?php

namespace App\Services\Payments;

use App\Models\Payment;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MpesaDriver
{
    /**
     * Dispatch an M-Pesa STK push.
     *
     * Without Daraja credentials this behaves as a simulator and leaves
     * the payment pending; pasting credentials activates live sandbox calls.
     *
     * @return array{status: string, provider_reference?: string, checkout_url?: string}
     */
    public function charge(Payment $payment): array
    {
        $key = config('services.daraja.consumer_key');
        $secret = config('services.daraja.consumer_secret');
        $shortcode = config('services.daraja.shortcode');
        $passkey = config('services.daraja.passkey');

        if (! $key || ! $secret || ! $shortcode || ! $passkey) {
            Log::info("Daraja simulator: STK push queued for {$payment->reference}");

            return ['status' => 'pending', 'provider_reference' => null, 'checkout_url' => null];
        }

        $base = config('services.daraja.env') === 'production'
            ? 'https://api.safaricom.co.ke'
            : 'https://sandbox.safaricom.co.ke';

        $token = Http::withBasicAuth($key, $secret)
            ->get("{$base}/oauth/v1/generate", ['grant_type' => 'client_credentials'])
            ->throw()
            ->json('access_token');

        $timestamp = now()->format('YmdHis');
        $password = base64_encode($shortcode.$passkey.$timestamp);
        $phone = $payment->meta['phone'] ?? null;

        if (! $phone) {
            return ['status' => 'pending', 'provider_reference' => null, 'checkout_url' => null];
        }

        $response = Http::withToken($token)->post("{$base}/mpesa/stkpush/v1/processrequest", [
            'BusinessShortCode' => $shortcode,
            'Password' => $password,
            'Timestamp' => $timestamp,
            'TransactionType' => 'CustomerPayBillOnline',
            'Amount' => (int) round($payment->amount / 100),
            'PartyA' => $phone,
            'PartyB' => $shortcode,
            'PhoneNumber' => $phone,
            'CallBackURL' => config('services.daraja.callback_url'),
            'AccountReference' => $payment->reference,
            'TransactionDesc' => "PesaFlow {$payment->reference}",
        ])->throw()->json();

        return [
            'status' => 'pending',
            'provider_reference' => $response['CheckoutRequestID'] ?? null,
            'checkout_url' => null,
        ];
    }
}
