<?php

namespace App\Services;

use App\Models\IdempotencyKey;
use App\Models\Merchant;
use App\Models\Payment;
use App\Services\Payments\AirtelDriver;
use App\Services\Payments\CardDriver;
use App\Services\Payments\MpesaDriver;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PaymentService
{
    public function __construct(
        private FeeService $fees,
        private LedgerService $ledger,
        private MpesaDriver $mpesa,
        private AirtelDriver $airtel,
        private CardDriver $card,
    ) {}

    /**
     * Initialize a payment: idempotent create, fee + ledger posting,
     * then provider dispatch. Amounts are minor units.
     *
     * @param  array{amount: int, currency?: string, email?: string, reference?: string, payment_method?: string, callback_url?: string, customer_id?: int}  $data
     * @return array{payment: Payment, replayed: bool}
     */
    public function initialize(Merchant $merchant, array $data, ?string $idempotencyKey): array
    {
        if ($idempotencyKey) {
            $existing = $this->replay($merchant, $data, $idempotencyKey);
            if ($existing) {
                return $existing;
            }
        }

        return DB::transaction(function () use ($merchant, $data, $idempotencyKey): array {
            $amount = $data['amount'];
            $provider = $data['payment_method'] ?? 'mpesa';
            $fee = $this->fees->forAmount($amount, $provider);

            $payment = Payment::create([
                'merchant_id' => $merchant->id,
                'customer_id' => $data['customer_id'] ?? null,
                'reference' => $data['reference'] ?? 'ORDER-'.strtoupper(Str::random(6)),
                'amount' => $amount,
                'fee_amount' => $fee,
                'net_amount' => $amount - $fee,
                'currency' => $data['currency'] ?? 'KES',
                'provider' => $provider,
                'status' => 'pending',
                'checkout_url' => null,
                'idempotency_key' => $idempotencyKey,
                'meta' => ['email' => $data['email'] ?? null, 'callback_url' => $data['callback_url'] ?? null],
            ]);

            $this->ledger->post($merchant, $payment, [
                ['account' => 'clearing', 'debit' => $amount, 'narration' => "Clearing for {$payment->reference}"],
                ['account' => "{$provider}_suspense", 'credit' => $amount, 'narration' => "Provider suspense for {$payment->reference}"],
            ], $payment->currency);

            $dispatch = match ($provider) {
                'airtel' => $this->airtel->charge($payment),
                'card' => $this->card->charge($payment),
                default => $this->mpesa->charge($payment),
            };

            $payment->update([
                'provider_reference' => $dispatch['provider_reference'] ?? null,
                'checkout_url' => $dispatch['checkout_url'] ?? null,
                'status' => $dispatch['status'] ?? 'pending',
            ]);

            if ($idempotencyKey) {
                IdempotencyKey::create([
                    'merchant_id' => $merchant->id,
                    'key' => $idempotencyKey,
                    'request_hash' => hash('sha256', json_encode($data)),
                    'response_code' => 201,
                    'response_body' => ['payment_id' => $payment->id, 'reference' => $payment->reference],
                ]);
            }

            return ['payment' => $payment->fresh(), 'replayed' => false];
        });
    }

    /**
     * Return the stored response when an idempotency key repeats.
     *
     * @return array{payment: Payment, replayed: bool}|null
     */
    private function replay(Merchant $merchant, array $data, string $idempotencyKey): ?array
    {
        $hash = hash('sha256', json_encode($data));

        $record = IdempotencyKey::where('merchant_id', $merchant->id)
            ->where('key', $idempotencyKey)
            ->first();

        if (! $record) {
            return null;
        }

        if ($record->request_hash !== $hash) {
            abort(422, 'Idempotency key already used with a different payload.');
        }

        $payment = Payment::where('merchant_id', $merchant->id)
            ->where('idempotency_key', $idempotencyKey)
            ->latest()
            ->first();

        if (! $payment) {
            return null;
        }

        return ['payment' => $payment, 'replayed' => true];
    }
}
