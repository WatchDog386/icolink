<?php

namespace App\Services\Payments;

use App\Models\Payment;
use Illuminate\Support\Facades\Log;

class AirtelDriver
{
    /**
     * Dispatch an Airtel Money collection prompt.
     *
     * Simulator until Airtel credentials are pasted into .env.
     *
     * @return array{status: string, provider_reference?: string, checkout_url?: string}
     */
    public function charge(Payment $payment): array
    {
        if (! config('services.airtel.client_id') || ! config('services.airtel.client_secret')) {
            Log::info("Airtel simulator: collection queued for {$payment->reference}");

            return ['status' => 'pending', 'provider_reference' => null, 'checkout_url' => null];
        }

        // Live Airtel Money API wiring goes here (OAuth + POST /merchant/v1/payments/).

        return ['status' => 'pending', 'provider_reference' => null, 'checkout_url' => null];
    }
}
