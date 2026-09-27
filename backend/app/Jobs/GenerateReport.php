<?php

namespace App\Jobs;

use App\Models\Customer;
use App\Models\Payment;
use App\Models\Payout;
use App\Models\Refund;
use App\Models\Report;
use App\Models\Settlement;
use Closure;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;
use Throwable;

/**
 * Renders an export to CSV on the private disk.
 *
 * Rows are streamed in chunks straight into the file, so a merchant with a
 * million payments costs the worker the same memory as one with ten. Each
 * report covers the mode (live or test) it was requested in.
 */
class GenerateReport implements ShouldQueue
{
    use Queueable;

    /** Rows fetched per query while streaming. */
    private const CHUNK = 1000;

    /**
     * Create a new job instance.
     */
    public function __construct(public int $reportId) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $report = Report::findOrFail($this->reportId);
        $report->update(['status' => 'processing']);

        [$headers, $query, $row] = match ($report->kind) {
            'payouts' => $this->payouts($report),
            'refunds' => $this->refunds($report),
            'settlements' => $this->settlements($report),
            'customers' => $this->customers($report),
            default => $this->transactions($report),
        };

        $stream = fopen('php://temp', 'w+b');
        fputcsv($stream, $headers, escape: '');
        foreach ($query->lazyByIdDesc(self::CHUNK) as $record) {
            fputcsv($stream, array_map($this->safeCell(...), $row($record)), escape: '');
        }
        rewind($stream);

        $filename = strtolower($report->kind).'_'.($report->livemode ? '' : 'test_').now()->format('Y-m-d').'.csv';
        $path = "reports/{$report->merchant_id}/{$report->id}_{$filename}";
        Storage::disk('local')->writeStream($path, $stream);
        fclose($stream);

        $report->update(['status' => 'ready', 'filename' => $filename, 'path' => $path]);
    }

    /**
     * Tell the merchant the export failed instead of leaving it "processing".
     */
    public function failed(?Throwable $exception): void
    {
        Report::whereKey($this->reportId)->update(['status' => 'failed']);
    }

    /**
     * A cell a spreadsheet will show as text: values starting with = + - @
     * (a customer's email or a reference, say) would otherwise run as
     * formulas when the file is opened (CSV injection).
     */
    private function safeCell(string $value): string
    {
        return $value !== '' && in_array($value[0], ['=', '+', '-', '@', "\t", "\r"], true) ? "'".$value : $value;
    }

    private function money(int $minor): string
    {
        return number_format($minor / 100, 2, '.', '');
    }

    /** @return array{0: list<string>, 1: Builder<Payment>, 2: Closure(Payment): list<string>} */
    private function transactions(Report $report): array
    {
        return [
            ['reference', 'customer', 'method', 'status', 'amount', 'fee', 'net', 'receipt', 'created_at'],
            Payment::with('customer:id,email')->where('merchant_id', $report->merchant_id)->where('livemode', $report->livemode),
            fn (Payment $p): array => [
                $p->reference, $p->customer?->email ?? '', $p->provider, $p->status,
                $this->money($p->amount), $this->money($p->fee_amount), $this->money($p->net_amount),
                (string) ($p->meta['receipt'] ?? ''), $p->created_at?->toISOString() ?? '',
            ],
        ];
    }

    /** @return array{0: list<string>, 1: Builder<Payout>, 2: Closure(Payout): list<string>} */
    private function payouts(Report $report): array
    {
        return [
            ['transfer', 'recipient', 'status', 'amount', 'requested'],
            Payout::where('merchant_id', $report->merchant_id)->where('livemode', $report->livemode),
            fn (Payout $p): array => [
                $p->public_id, $p->channel, $p->status, $this->money($p->amount), $p->created_at?->toISOString() ?? '',
            ],
        ];
    }

    /** @return array{0: list<string>, 1: Builder<Refund>, 2: Closure(Refund): list<string>} */
    private function refunds(Report $report): array
    {
        return [
            ['refund', 'payment', 'type', 'status', 'amount'],
            Refund::with('payment:id,reference')->where('merchant_id', $report->merchant_id)->where('livemode', $report->livemode),
            fn (Refund $r): array => [
                $r->public_id, $r->payment?->reference ?? '', $r->type, $r->status, $this->money($r->amount),
            ],
        ];
    }

    /** @return array{0: list<string>, 1: Builder<Settlement>, 2: Closure(Settlement): list<string>} */
    private function settlements(Report $report): array
    {
        return [
            ['settlement', 'period', 'gross', 'fees', 'net', 'status'],
            // Only live money is settled.
            Settlement::where('merchant_id', $report->merchant_id)->when(! $report->livemode, fn ($q) => $q->whereRaw('1 = 0')),
            fn (Settlement $s): array => [
                $s->public_id, $s->period?->toDateString() ?? '',
                $this->money($s->gross), $this->money($s->fees), $this->money($s->net), $s->status,
            ],
        ];
    }

    /** @return array{0: list<string>, 1: Builder<Customer>, 2: Closure(Customer): list<string>} */
    private function customers(Report $report): array
    {
        return [
            ['email', 'phone', 'payments', 'lifetime_spend'],
            Customer::where('merchant_id', $report->merchant_id),
            fn (Customer $c): array => [
                $c->email, $c->phone ?? '', (string) $c->payments_count, $this->money((int) $c->lifetime_spend),
            ],
        ];
    }
}
