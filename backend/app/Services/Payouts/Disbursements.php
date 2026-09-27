<?php

namespace App\Services\Payouts;

use Illuminate\Support\Str;
use Throwable;

/**
 * Sends money out (transfers, refunds, settlements) through whichever rail
 * serves the destination.
 *
 * Test mode never moves money: every send succeeds at once, simulated.
 * Live mode uses a real rail when one is wired (M-Pesa B2C) and otherwise
 * queues the send for an operator to carry out and confirm in the operator
 * console (bank transfers, Paybill/Till settlements, Airtel until its API
 * lands). It is never reported as sent when it wasn't.
 */
class Disbursements
{
    public function __construct(private MpesaB2cDriver $mpesa) {}

    /**
     * @param  'mpesa'|'airtel'|'bank'  $channel
     * @return array{status: 'success'|'processing'|'failed', reference: ?string, failure: ?string, manual: bool}
     */
    public function send(string $channel, string $account, int $amount, string $reference, string $remarks, bool $livemode): array
    {
        if (! $livemode) {
            return ['status' => 'success', 'reference' => 'sim_'.Str::lower(Str::random(16)), 'failure' => null, 'manual' => false];
        }

        if ($channel === 'mpesa' && $this->mpesa->configured(true)) {
            try {
                return [...$this->mpesa->send($account, $amount, $reference, $remarks), 'manual' => false];
            } catch (Throwable $e) {
                report($e);

                // Unreachable is not refused: leave it for an operator rather
                // than fail a send that may yet have gone through.
                return ['status' => 'processing', 'reference' => null, 'failure' => null, 'manual' => true];
            }
        }

        return ['status' => 'processing', 'reference' => null, 'failure' => null, 'manual' => true];
    }
}
