<?php

namespace App\Console\Commands;

use App\Models\Merchant;
use App\Models\Payment;
use App\Services\SettlementService;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;
use Throwable;

/**
 * Pays approved businesses their collections (T+1), each on its own
 * schedule: daily (business days; Monday also covers the weekend), weekly
 * (Mondays), monthly (the first business day of the month) or manual (never:
 * the money stays in the balance until the business withdraws it).
 * Scheduled every morning in routes/console.php.
 *
 *   php artisan icolink:settle
 *   php artisan icolink:settle --at="2026-10-05 06:00"   (as if it were then)
 */
class SettleBalances extends Command
{
    /** @var string */
    protected $signature = 'icolink:settle {--at= : Settle as if it were this Nairobi time}';

    /** @var string */
    protected $description = 'Pay approved businesses their collections, into their payout accounts';

    private const TIMEZONE = 'Africa/Nairobi';

    public function handle(SettlementService $settlements): int
    {
        $now = $this->option('at')
            ? CarbonImmutable::parse((string) $this->option('at'), self::TIMEZONE)
            : CarbonImmutable::now(self::TIMEZONE);
        // Everything that arrived before midnight Nairobi time today.
        $cutoff = $now->startOfDay()->utc();

        $settled = 0;
        foreach (Merchant::where('status', 'active')->lazyById() as $merchant) {
            if (! $this->due((string) $merchant->setting('payouts.schedule'), $now)) {
                continue;
            }

            $currencies = Payment::where('merchant_id', $merchant->id)
                ->where('livemode', true)
                ->where('status', 'success')
                ->whereNull('settlement_id')
                ->where('paid_at', '<', $cutoff)
                ->distinct()
                ->pluck('currency');

            foreach ($currencies as $currency) {
                try {
                    if ($settlements->settle($merchant, $currency, $cutoff) !== null) {
                        $settled++;
                    }
                } catch (Throwable $e) {
                    // One business's problem must not stop everyone else's payout.
                    report($e);
                    $this->error("{$merchant->public_id} {$currency}: {$e->getMessage()}");
                }
            }
        }

        $this->info("{$settled} settlement(s) made.");

        return self::SUCCESS;
    }

    private function due(string $schedule, CarbonImmutable $now): bool
    {
        return match ($schedule) {
            'manual' => false,
            'weekly' => $now->isMonday(),
            'monthly' => $now->isSameDay($this->firstBusinessDay($now)),
            default => $now->isWeekday(),
        };
    }

    private function firstBusinessDay(CarbonImmutable $now): CarbonImmutable
    {
        $day = $now->startOfMonth();
        while ($day->isWeekend()) {
            $day = $day->addDay();
        }

        return $day;
    }
}
