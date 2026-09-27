<?php

namespace App\Jobs;

use App\Models\Payout;
use App\Models\Refund;
use App\Models\Settlement;
use App\Services\RefundService;
use App\Services\SettlementService;
use App\Services\TransferService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/**
 * Sends one transfer, refund or settlement to its rail. Each service claims
 * the record (dispatched_at) before sending, so a retried job is harmless.
 */
class ProcessDisbursement implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /**
     * @param  'transfer'|'refund'|'settlement'  $kind
     */
    public function __construct(public string $kind, public int $id)
    {
        $this->afterCommit();
    }

    /** @return list<int> */
    public function backoff(): array
    {
        return [30, 120, 600];
    }

    public function handle(TransferService $transfers, RefundService $refunds, SettlementService $settlements): void
    {
        match ($this->kind) {
            'transfer' => $transfers->process(Payout::findOrFail($this->id)),
            'refund' => $refunds->process(Refund::findOrFail($this->id)),
            'settlement' => $settlements->process(Settlement::findOrFail($this->id)),
        };
    }
}
