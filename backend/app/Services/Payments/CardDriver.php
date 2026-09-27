<?php

namespace App\Services\Payments;

use App\Models\Payment;
use Illuminate\Support\Facades\Log;

class CardDriver
{
    /**
     * Whether cards can be taken in this mode. Test mode runs on the
     * simulator; live cards need an acquirer, not wired yet.
     */
    public function available(bool $livemode): bool
    {
        return ! $livemode;
    }

    /**
     * Initialize a card checkout session.
     *
     * Simulator until card acquirer keys are pasted into .env.
     *
     * @return array{status: string, provider_reference?: string, checkout_url?: string}
     */
    public function charge(Payment $payment): array
    {
        if (! config('services.card.secret_key')) {
            Log::info("Card simulator: checkout session queued for {$payment->reference}");

            return ['status' => 'pending', 'provider_reference' => null, 'checkout_url' => null];
        }

        // Live acquirer wiring goes here (create checkout session, return its URL).

        return ['status' => 'pending', 'provider_reference' => null, 'checkout_url' => null];
    }
}
