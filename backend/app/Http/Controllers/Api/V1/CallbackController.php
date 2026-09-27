<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Payout;
use App\Models\Refund;
use App\Models\Settlement;
use App\Services\CheckoutService;
use App\Services\Payments\AirtelDriver;
use App\Services\Payments\CardDriver;
use App\Services\PaymentService;
use App\Services\RefundService;
use App\Services\SettlementService;
use App\Services\TransferService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Throwable;

class CallbackController extends Controller
{
    /**
     * M-Pesa Daraja STK callback.
     *
     * A callback moves money, so it is trusted only when it carries our
     * shared secret (and, if configured, comes from Safaricom's IPs), only
     * when the amount paid is the amount asked for, and only once: a repeat
     * of an already-decided payment is acknowledged and ignored.
     *
     * On the hosted checkout a customer can try again, which sends a new
     * prompt. Money paid through an earlier prompt still finds its payment,
     * and is held for review rather than credited on its own.
     */
    public function daraja(Request $request, PaymentService $payments, CheckoutService $checkout): JsonResponse
    {
        if (! $this->fromSafaricom($request)) {
            Log::warning('Rejected a Daraja callback that failed the sender check.', ['ip' => $request->ip()]);

            return response()->json(['ResultCode' => 1, 'ResultDesc' => 'Rejected'], 403);
        }

        $callback = $request->input('Body.stkCallback', []);
        $checkoutId = $callback['CheckoutRequestID'] ?? null;
        $resultCode = (int) ($callback['ResultCode'] ?? -1);

        if (! $checkoutId) {
            Log::warning('Daraja callback without CheckoutRequestID.');

            return response()->json(['ResultCode' => 1, 'ResultDesc' => 'Rejected']);
        }

        $payment = Payment::where('provider', 'mpesa')->where('provider_reference', $checkoutId)->first();
        $earlier = false;
        if (! $payment) {
            $payment = Payment::whereJsonContains('meta->earlier_prompts', $checkoutId)->first();
            $earlier = $payment !== null;
        }

        if (! $payment) {
            Log::warning("Daraja callback for unknown checkout {$checkoutId}.");

            return response()->json(['ResultCode' => 1, 'ResultDesc' => 'Unknown payment']);
        }

        if ($resultCode === 0) {
            $items = collect($callback['CallbackMetadata']['Item'] ?? [])
                ->filter(fn ($item): bool => is_array($item) && isset($item['Name']))
                ->mapWithKeys(fn (array $item): array => [$item['Name'] => $item['Value'] ?? null]);

            // M-Pesa collects whole shillings: we asked for the amount rounded.
            $asked = (int) round($payment->amount / 100) * 100;
            $paid = (int) round(((float) ($items['Amount'] ?? 0)) * 100);

            $receipt = isset($items['MpesaReceiptNumber']) ? (string) $items['MpesaReceiptNumber'] : null;
            $review = match (true) {
                $earlier => "Paid through an earlier M-Pesa prompt ({$checkoutId}) after the customer had tried again",
                $paid !== $asked => "M-Pesa reported {$paid}, expected {$asked}",
                default => null,
            };

            $resolved = $payments->resolve($payment, $review === null ? 'success' : 'review', [
                'receipt' => $receipt,
                'payer_phone' => isset($items['PhoneNumber']) ? (string) $items['PhoneNumber'] : null,
                'paid_amount' => $paid,
                'review_reason' => $review,
            ]);

            // Not a repeat of the callback that decided it: the customer paid
            // a payment that was already paid (or abandoned), and needs their
            // money back.
            if (! $resolved && ($payment->fresh()->meta['receipt'] ?? null) !== $receipt) {
                Log::critical("M-Pesa payment {$receipt} for {$payment->reference} arrived after the payment was decided; refund the customer.", [
                    'checkout_request_id' => $checkoutId,
                    'amount' => $paid,
                ]);
            }
        } elseif (! $earlier) {
            // A declined or unanswered prompt. An earlier prompt failing
            // changes nothing: the customer has already tried again.
            $checkout->decline($payment, (string) ($callback['ResultDesc'] ?? 'The payment was not completed.'), [
                'result_code' => $resultCode,
                'result_desc' => $callback['ResultDesc'] ?? null,
            ]);
        }

        return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
    }

    /**
     * Daraja B2C result: how a transfer or refund sent to an M-Pesa number
     * ended. It is found by the reference we sent as OriginatorConversationID
     * (po_… a transfer, rfd_… a refund, stl_… a settlement to an M-Pesa
     * number), or by Daraja's ConversationID.
     */
    public function darajaB2cResult(Request $request, TransferService $transfers, RefundService $refunds, SettlementService $settlements): JsonResponse
    {
        if (! $this->fromSafaricom($request)) {
            Log::warning('Rejected a Daraja B2C result that failed the sender check.', ['ip' => $request->ip()]);

            return response()->json(['ResultCode' => 1, 'ResultDesc' => 'Rejected'], 403);
        }

        $result = (array) $request->input('Result', []);
        $this->finishDisbursement(
            $transfers,
            $refunds,
            $settlements,
            (string) ($result['OriginatorConversationID'] ?? ''),
            isset($result['ConversationID']) ? (string) $result['ConversationID'] : null,
            (int) ($result['ResultCode'] ?? -1) === 0,
            isset($result['TransactionID']) ? (string) $result['TransactionID'] : null,
            isset($result['ResultDesc']) ? (string) $result['ResultDesc'] : null,
        );

        return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
    }

    /**
     * Daraja B2C queue timeout: the request expired before M-Pesa sent any
     * money, so the transfer or refund failed and its money returns.
     */
    public function darajaB2cTimeout(Request $request, TransferService $transfers, RefundService $refunds, SettlementService $settlements): JsonResponse
    {
        if (! $this->fromSafaricom($request)) {
            return response()->json(['ResultCode' => 1, 'ResultDesc' => 'Rejected'], 403);
        }

        $result = (array) $request->input('Result', []);
        $this->finishDisbursement(
            $transfers,
            $refunds,
            $settlements,
            (string) ($result['OriginatorConversationID'] ?? ''),
            isset($result['ConversationID']) ? (string) $result['ConversationID'] : null,
            false,
            null,
            'M-Pesa timed out before sending the money.',
        );

        return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
    }

    /**
     * Airtel Money collection callback. It must carry our token
     * (AIRTEL_CALLBACK_TOKEN), and even then only names the transaction:
     * Airtel is asked what became of it, and that answer decides.
     */
    public function airtel(Request $request, AirtelDriver $airtel, CheckoutService $checkout): JsonResponse
    {
        if (! $this->carriesToken($request, (string) config('services.airtel.callback_token'))) {
            Log::warning('Rejected an Airtel callback without our token.', ['ip' => $request->ip()]);

            return response()->json(['status' => 'rejected'], 403);
        }

        $id = (string) $request->input('transaction.id', '');
        $payment = $id === '' ? null : $this->attempt('airtel', $id);
        if (! $payment) {
            Log::warning("Airtel callback for unknown transaction {$id}.");

            return response()->json(['status' => 'unknown']);
        }

        $answer = $airtel->query($payment, $id);
        if ($answer !== null) {
            $checkout->settle($payment, $id, $answer);
        }

        return response()->json(['status' => 'accepted']);
    }

    /**
     * Pesapal payment notification (IPN) for a card payment. It must carry
     * our token (PESAPAL_IPN_TOKEN), and even then only names the order:
     * Pesapal is asked what became of it, and that answer decides. Pesapal
     * expects its notification echoed back with status 200, or retries.
     */
    public function card(Request $request, CardDriver $card, CheckoutService $checkout): JsonResponse
    {
        $tracking = (string) $request->input('OrderTrackingId', '');
        $ack = fn (int $status): JsonResponse => response()->json([
            'orderNotificationType' => $request->input('OrderNotificationType'),
            'orderTrackingId' => $tracking,
            'orderMerchantReference' => $request->input('OrderMerchantReference'),
            'status' => $status,
        ], $status === 403 ? 403 : 200);

        if (! $this->carriesToken($request, (string) config('services.pesapal.ipn_token'))) {
            Log::warning('Rejected a Pesapal notification without our token.', ['ip' => $request->ip()]);

            return $ack(403);
        }

        $payment = $tracking === '' ? null : $this->attempt('card', $tracking);
        if (! $payment) {
            Log::warning("Pesapal notification for unknown order {$tracking}.");

            return $ack(200);
        }

        try {
            $answer = $card->query($payment, $tracking);
        } catch (Throwable $e) {
            // Pesapal will notify again.
            report($e);

            return $ack(500);
        }

        if ($answer !== null) {
            $checkout->settle($payment, $tracking, $answer);
        }

        return $ack(200);
    }

    /** The payment an Airtel or Pesapal reference belongs to, including attempts since replaced. */
    private function attempt(string $provider, string $reference): ?Payment
    {
        return Payment::where('provider', $provider)->where('provider_reference', $reference)->first()
            ?? Payment::whereJsonContains('meta->earlier_prompts', $reference)->first();
    }

    /**
     * The request carries our token, when one is configured. In production
     * one must be, or nothing is trusted.
     */
    private function carriesToken(Request $request, string $token): bool
    {
        if ($token === '') {
            return ! app()->isProduction();
        }

        return hash_equals($token, (string) $request->query('token'));
    }

    /**
     * The callback carries our shared secret (DARAJA_CALLBACK_TOKEN), and
     * comes from an allowed IP when DARAJA_ALLOWED_IPS is set. In production
     * a secret or an IP list must be configured, or nothing is trusted.
     */
    private function fromSafaricom(Request $request): bool
    {
        $token = (string) config('services.daraja.callback_token');
        $allowed = array_values(array_filter(array_map('trim', explode(',', (string) config('services.daraja.allowed_ips')))));

        if ($token !== '' && ! hash_equals($token, (string) $request->query('token'))) {
            return false;
        }

        if ($allowed !== [] && ! in_array($request->ip(), $allowed, true)) {
            return false;
        }

        return ! (app()->isProduction() && $token === '' && $allowed === []);
    }

    private function finishDisbursement(TransferService $transfers, RefundService $refunds, SettlementService $settlements, string $ours, ?string $conversation, bool $succeeded, ?string $receipt, ?string $reason): void
    {
        $find = fn (string $model, string $referenceColumn) => $model::query()
            ->where(fn ($q) => $q->where('public_id', $ours)->when($conversation, fn ($q) => $q->orWhere($referenceColumn, $conversation)))
            ->first();

        if ($transfer = $find(Payout::class, 'provider_reference')) {
            $transfers->complete($transfer, $succeeded, $receipt, $reason);
        } elseif ($refund = $find(Refund::class, 'provider_reference')) {
            $refunds->complete($refund, $succeeded, $receipt, $reason);
        } elseif ($settlement = $find(Settlement::class, 'reference')) {
            $settlements->complete($settlement, $succeeded, $receipt, $reason);
        } else {
            Log::warning("Daraja B2C result for unknown reference {$ours}.");
        }
    }
}
