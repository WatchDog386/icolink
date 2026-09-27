<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Payment;
use App\Models\Payout;
use App\Models\Refund;
use App\Models\Settlement;
use App\Services\PaymentService;
use App\Services\RefundService;
use App\Services\SettlementService;
use App\Services\TransferService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * The operator's money-out queue: live transfers, refunds and settlements
 * that a person has to carry out (no rail wired for them) or chase (a rail
 * hasn't answered in 30 minutes), and payments held for review.
 */
class DisbursementController extends Controller
{
    /** How long a sent item may wait for its rail before an operator is asked. */
    private const STALE_MINUTES = 30;

    public function index(): JsonResponse
    {
        $needsOperator = fn (Builder $q) => $q->where('status', 'processing')->where(
            fn (Builder $q) => $q->where('awaiting_operator', true)
                ->orWhere('dispatched_at', '<', now()->subMinutes(self::STALE_MINUTES)),
        );

        $transfers = Payout::with(['merchant:id,public_id,trading_name', 'recipient'])
            ->where('livemode', true)->where($needsOperator)->oldest()->get()
            ->map(fn (Payout $p): array => $this->row('transfer', $p->public_id, $p->merchant, $p->amount, $p->currency, $p->channel, $p->reason, $p->awaiting_operator, $p->created_at?->toISOString()));

        $refunds = Refund::with(['merchant:id,public_id,trading_name', 'payment'])
            ->where('livemode', true)->where($needsOperator)->oldest()->get()
            ->map(fn (Refund $r): array => $this->row(
                'refund', $r->public_id, $r->merchant, $r->amount, $r->currency,
                trim(($r->payment?->provider ?? '').' refund for '.($r->payment?->reference ?? '').' to '.($r->payment?->meta['payer_phone'] ?? $r->payment?->meta['phone'] ?? $r->payment?->meta['email'] ?? 'the payer')),
                $r->reason, $r->awaiting_operator, $r->created_at?->toISOString(),
            ));

        $settlements = Settlement::with(['merchant:id,public_id,trading_name', 'payoutAccount'])
            ->where($needsOperator)->oldest()->get()
            ->map(fn (Settlement $s): array => $this->row(
                'settlement', $s->public_id, $s->merchant, $s->net, $s->currency,
                $s->payoutAccount ? "{$s->payoutAccount->provider} {$s->payoutAccount->account_number} ({$s->payoutAccount->account_name})" : 'No payout account',
                "Collections of {$s->period?->toDateString()}", $s->awaiting_operator, $s->created_at?->toISOString(),
            ));

        $reviews = Payment::with('merchant:id,public_id,trading_name')
            ->where('status', 'review')->oldest()->get()
            ->map(fn (Payment $p): array => [
                'reference' => $p->reference,
                'merchant' => ['id' => $p->merchant?->public_id, 'name' => $p->merchant?->trading_name],
                'amount' => $p->amount,
                'paid_amount' => $p->meta['paid_amount'] ?? null,
                'currency' => $p->currency,
                'reason' => $p->meta['review_reason'] ?? null,
                'receipt' => $p->meta['receipt'] ?? null,
                'livemode' => (bool) $p->livemode,
                'created_at' => $p->created_at?->toISOString(),
            ]);

        return response()->json([
            'data' => [...$transfers, ...$refunds, ...$settlements],
            'reviews' => $reviews,
        ]);
    }

    /**
     * Record that an operator sent the money (with the bank or M-Pesa
     * reference) or couldn't (with why). A failed item's money returns to
     * the business's balance.
     */
    public function complete(Request $request, string $kind, string $id, TransferService $transfers, RefundService $refunds, SettlementService $settlements): JsonResponse
    {
        $data = $request->validate([
            'outcome' => ['required', 'in:success,failed'],
            'reference' => ['required_if:outcome,success', 'nullable', 'string', 'max:100'],
            'reason' => ['required_if:outcome,failed', 'nullable', 'string', 'min:5', 'max:255'],
        ]);
        $succeeded = $data['outcome'] === 'success';

        [$record, $done] = match ($kind) {
            'transfer' => [$p = Payout::where('public_id', $id)->firstOrFail(), $transfers->complete($p, $succeeded, $data['reference'] ?? null, $data['reason'] ?? null)],
            'refund' => [$r = Refund::where('public_id', $id)->firstOrFail(), $refunds->complete($r, $succeeded, $data['reference'] ?? null, $data['reason'] ?? null)],
            'settlement' => [$s = Settlement::where('public_id', $id)->firstOrFail(), $settlements->complete($s, $succeeded, $data['reference'] ?? null, $data['reason'] ?? null)],
            default => abort(404),
        };
        abort_unless($done, 409, 'This has already been completed.');

        $this->audit($request, $record->merchant_id, "platform.{$kind}.{$data['outcome']}", "{$kind}:{$id}".($succeeded ? " ref {$data['reference']}" : " — {$data['reason']}"));

        return response()->json(['id' => $id, 'status' => $record->fresh()->status]);
    }

    /**
     * Decide a payment held for review: credit it, or reject it.
     */
    public function review(Request $request, string $reference, PaymentService $payments): JsonResponse
    {
        $data = $request->validate([
            'decision' => ['required', 'in:credit,reject'],
            'note' => ['required', 'string', 'min:5', 'max:255'],
        ]);

        $payment = Payment::where('reference', $reference)->where('status', 'review')->firstOrFail();
        abort_unless($payments->decideReview($payment, $data['decision'] === 'credit', $data['note']), 409, 'This payment has already been decided.');

        $this->audit($request, $payment->merchant_id, "platform.payment.review.{$data['decision']}", "payment:{$reference} — {$data['note']}");

        return response()->json(['reference' => $reference, 'status' => $payment->fresh()->status]);
    }

    /**
     * @return array<string, mixed>
     */
    private function row(string $kind, string $id, mixed $merchant, int $amount, string $currency, ?string $destination, ?string $note, bool $awaitingOperator, ?string $created): array
    {
        return [
            'kind' => $kind,
            'id' => $id,
            'merchant' => ['id' => $merchant?->public_id, 'name' => $merchant?->trading_name],
            'amount' => $amount,
            'currency' => $currency,
            'destination' => $destination,
            'note' => $note,
            // Needs sending by hand, or was sent and never answered.
            'why' => $awaitingOperator ? 'send_by_hand' : 'no_answer',
            'created_at' => $created,
        ];
    }

    private function audit(Request $request, int $merchantId, string $action, string $resource): void
    {
        AuditLog::create([
            'merchant_id' => $merchantId,
            'user_id' => $request->user()->id,
            'actor' => $request->user()->email,
            'action' => $action,
            'resource' => mb_substr($resource, 0, 255),
            'ip' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 255),
        ]);
    }
}
