<?php

namespace App\Jobs;

use App\Models\Customer;
use App\Models\Payment;
use App\Models\Payout;
use App\Models\Refund;
use App\Models\Report;
use App\Models\Settlement;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;

class GenerateReport implements ShouldQueue
{
    use Queueable;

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

        [$headers, $rows] = match ($report->kind) {
            'payouts' => $this->payouts($report->merchant_id),
            'refunds' => $this->refunds($report->merchant_id),
            'settlements' => $this->settlements($report->merchant_id),
            'customers' => $this->customers($report->merchant_id),
            default => $this->transactions($report->merchant_id),
        };

        $csv = $this->toCsv($headers, $rows);
        $filename = strtolower($report->kind).'_'.now()->format('Y-m-d').'.csv';
        $path = "reports/{$report->merchant_id}/{$filename}";
        Storage::disk('local')->put($path, $csv);

        $report->update(['status' => 'ready', 'filename' => $filename, 'path' => $path]);
    }

    /** @return array{0: list<string>, 1: list<list<string>>} */
    private function transactions(int $merchantId): array
    {
        $rows = Payment::where('merchant_id', $merchantId)->latest()->get()->map(
            fn (Payment $p): array => [
                $p->reference, $p->customer?->email ?? '', $p->provider, $p->status,
                number_format($p->amount / 100, 2, '.', ''),
                number_format($p->fee_amount / 100, 2, '.', ''),
                number_format($p->net_amount / 100, 2, '.', ''),
                $p->created_at?->toISOString() ?? '',
            ]
        )->all();

        return [['reference', 'customer', 'method', 'status', 'amount', 'fee', 'net', 'created_at'], $rows];
    }

    /** @return array{0: list<string>, 1: list<list<string>>} */
    private function payouts(int $merchantId): array
    {
        $rows = Payout::where('merchant_id', $merchantId)->latest()->get()->map(
            fn (Payout $p): array => [
                $p->public_id, $p->channel, $p->status,
                number_format($p->amount / 100, 2, '.', ''),
                $p->created_at?->toISOString() ?? '',
            ]
        )->all();

        return [['payout', 'channel', 'status', 'amount', 'requested'], $rows];
    }

    /** @return array{0: list<string>, 1: list<list<string>>} */
    private function refunds(int $merchantId): array
    {
        $rows = Refund::where('merchant_id', $merchantId)->latest()->get()->map(
            fn (Refund $r): array => [
                $r->public_id, $r->payment?->reference ?? '', $r->type, $r->status,
                number_format($r->amount / 100, 2, '.', ''),
            ]
        )->all();

        return [['refund', 'payment', 'type', 'status', 'amount'], $rows];
    }

    /** @return array{0: list<string>, 1: list<list<string>>} */
    private function settlements(int $merchantId): array
    {
        $rows = Settlement::where('merchant_id', $merchantId)->latest()->get()->map(
            fn (Settlement $s): array => [
                $s->public_id, $s->period?->toDateString() ?? '',
                number_format($s->gross / 100, 2, '.', ''),
                number_format($s->fees / 100, 2, '.', ''),
                number_format($s->net / 100, 2, '.', ''),
                $s->status,
            ]
        )->all();

        return [['settlement', 'period', 'gross', 'fees', 'net', 'status'], $rows];
    }

    /** @return array{0: list<string>, 1: list<list<string>>} */
    private function customers(int $merchantId): array
    {
        $rows = Customer::where('merchant_id', $merchantId)->latest()->get()->map(
            fn (Customer $c): array => [
                $c->email, $c->phone ?? '', (string) $c->payments_count,
                number_format($c->lifetime_spend / 100, 2, '.', ''),
            ]
        )->all();

        return [['email', 'phone', 'payments', 'lifetime_spend'], $rows];
    }

    /**
     * @param  list<string>  $headers
     * @param  list<list<string>>  $rows
     */
    private function toCsv(array $headers, array $rows): string
    {
        $escape = fn (string $v): string => str_contains($v, ',') || str_contains($v, '"') || str_contains($v, "\n")
            ? '"'.str_replace('"', '""', $v).'"'
            : $v;

        $lines = [implode(',', array_map($escape, $headers))];
        foreach ($rows as $row) {
            $lines[] = implode(',', array_map($escape, $row));
        }

        return implode("\n", $lines)."\n";
    }
}
