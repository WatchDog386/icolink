<?php

namespace App\Console\Commands;

use App\Models\Payment;
use App\Services\CheckoutService;
use App\Services\Payments\AirtelDriver;
use App\Services\Payments\CardDriver;
use App\Services\Payments\MpesaDriver;
use App\Services\PaymentService;
use Illuminate\Console\Command;
use Throwable;

/**
 * Settles payments whose provider never called back:
 *
 * - an M-Pesa checkout still pending a few minutes after the prompt is
 *   asked about (STK Push Query), and finished with Daraja's answer;
 * - an Airtel Money or Pesapal card payment still pending a few minutes
 *   after it started is asked about the same way, until it is abandoned;
 * - a checkout nobody paid within a day is abandoned.
 *
 * Scheduled every five minutes in routes/console.php.
 */
class ReconcilePayments extends Command
{
    /** @var string */
    protected $signature = 'triopay:reconcile-payments';

    /** @var string */
    protected $description = 'Finish payments whose provider callback never arrived';

    /** Give the customer this long to answer the prompt before asking Daraja. */
    private const QUERY_AFTER_MINUTES = 3;

    /** Daraja only keeps STK requests queryable for a while. */
    private const QUERY_UNTIL_MINUTES = 90;

    private const ABANDON_AFTER_HOURS = 24;

    public function handle(PaymentService $payments, MpesaDriver $mpesa, AirtelDriver $airtel, CardDriver $card, CheckoutService $checkout): int
    {
        $queried = 0;
        $answered = 0;

        Payment::where('provider', 'mpesa')
            ->where('status', 'pending')
            ->whereNotNull('provider_reference')
            ->where('provider_reference', 'not like', 'sim_%')
            // Timed from the prompt (a hosted checkout can prompt again later).
            ->whereBetween('updated_at', [now()->subMinutes(self::QUERY_UNTIL_MINUTES), now()->subMinutes(self::QUERY_AFTER_MINUTES)])
            ->lazyById()
            ->each(function (Payment $payment) use ($payments, $mpesa, $checkout, &$queried, &$answered): void {
                try {
                    $queried++;
                    $outcome = $mpesa->query($payment);
                    if ($outcome === 'success' && $payments->resolve($payment, 'success', ['reconciled' => true])) {
                        $answered++;
                    } elseif ($outcome === 'failed') {
                        $checkout->decline($payment, 'The M-Pesa prompt was declined or timed out.', ['reconciled' => true]);
                        $answered++;
                    }
                } catch (Throwable $e) {
                    report($e);
                }
            });

        // Airtel and Pesapal keep answering for as long as the payment is open.
        foreach (['airtel' => $airtel, 'card' => $card] as $provider => $driver) {
            Payment::where('provider', $provider)
                ->where('status', 'pending')
                ->whereNotNull('provider_reference')
                ->where('updated_at', '<=', now()->subMinutes(self::QUERY_AFTER_MINUTES))
                ->lazyById()
                ->each(function (Payment $payment) use ($driver, $checkout, &$queried, &$answered): void {
                    try {
                        $queried++;
                        $answer = $driver->query($payment);
                        if ($answer !== null && $checkout->settle($payment, (string) $payment->provider_reference, $answer, ['reconciled' => true])) {
                            $answered++;
                        }
                    } catch (Throwable $e) {
                        report($e);
                    }
                });
        }

        $abandoned = 0;
        Payment::whereIn('status', PaymentService::OPEN_STATUSES)
            ->where('created_at', '<', now()->subHours(self::ABANDON_AFTER_HOURS))
            ->lazyById()
            ->each(function (Payment $payment) use ($payments, &$abandoned): void {
                if ($payments->resolve($payment, 'abandoned', ['failure' => 'no_answer'])) {
                    $abandoned++;
                }
            });

        $this->info("Asked providers about {$queried} payment(s), {$answered} finished; {$abandoned} abandoned.");

        return self::SUCCESS;
    }
}
