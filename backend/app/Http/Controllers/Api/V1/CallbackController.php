<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\LedgerService;
use App\Services\WebhookDispatcher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CallbackController extends Controller
{
    /**
     * M-Pesa Daraja STK callback. Finalizes the payment, posts the
     * settlement legs, and broadcasts a signed merchant webhook.
     */
    public function daraja(Request $request, LedgerService $ledger, WebhookDispatcher $webhooks): JsonResponse
    {
        $callback = $request->input('Body.stkCallback', []);
        $checkoutId = $callback['CheckoutRequestID'] ?? null;
        $resultCode = (int) ($callback['ResultCode'] ?? -1);

        if (! $checkoutId) {
            Log::warning('Daraja callback without CheckoutRequestID.');

            return response()->json(['ResultCode' => 1, 'ResultDesc' => 'Rejected']);
        }

        $payment = Payment::where('provider_reference', $checkoutId)->first();

        if (! $payment) {
            Log::warning("Daraja callback for unknown checkout {$checkoutId}.");

            return response()->json(['ResultCode' => 1, 'ResultDesc' => 'Unknown payment']);
        }

        DB::transaction(function () use ($payment, $resultCode, $ledger, $webhooks): void {
            if ($resultCode === 0) {
                $payment->update(['status' => 'success']);
                $ledger->post($payment->merchant, $payment, [
                    ['account' => 'mpesa_suspense', 'debit' => $payment->amount, 'narration' => "Release {$payment->reference}"],
                    ['account' => 'merchant_balance', 'credit' => $payment->net_amount, 'narration' => "Net settlement {$payment->reference}"],
                    ['account' => 'revenue_fees', 'credit' => $payment->fee_amount, 'narration' => "Fee revenue {$payment->reference}"],
                ], $payment->currency);

                $webhooks->broadcast($payment->merchant, 'payment.success', [
                    'reference' => $payment->reference,
                    'amount' => $payment->amount,
                    'currency' => $payment->currency,
                ]);
            } else {
                $payment->update(['status' => 'failed']);
                $webhooks->broadcast($payment->merchant, 'payment.failed', [
                    'reference' => $payment->reference,
                    'result_code' => $resultCode,
                ]);
            }
        });

        return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
    }

    /**
     * Airtel Money collection callback (wired when credentials land).
     */
    public function airtel(Request $request): JsonResponse
    {
        Log::info('Airtel callback received.', ['payload' => $request->all()]);

        return response()->json(['status' => 'accepted']);
    }

    /**
     * Card acquirer webhook (wired when credentials land).
     */
    public function card(Request $request): JsonResponse
    {
        Log::info('Card webhook received.', ['payload' => $request->except('card')]);

        return response()->json(['status' => 'accepted']);
    }
}
