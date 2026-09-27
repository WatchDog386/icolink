<?php

namespace App\Support;

use App\Models\Merchant;
use Closure;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Support\Facades\Cache;

/**
 * One merchant balance at a time: a transfer, refund or settlement checks
 * the balance and debits it while holding this lock, so two debits racing
 * each other can't both pass the check and overdraw it.
 */
final class BalanceLock
{
    private const SECONDS = 30;

    private const WAIT_SECONDS = 10;

    /**
     * @template TValue
     *
     * @param  Closure(): TValue  $callback
     * @return TValue
     */
    public static function run(Merchant $merchant, bool $livemode, string $currency, Closure $callback): mixed
    {
        $key = "balance:{$merchant->id}:".($livemode ? 'live' : 'test').":{$currency}";

        try {
            return Cache::lock($key, self::SECONDS)->block(self::WAIT_SECONDS, $callback);
        } catch (LockTimeoutException) {
            abort(409, 'Another payment out of this balance is being processed. Try again in a moment.');
        }
    }
}
