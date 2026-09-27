<?php

namespace App\Support;

use Closure;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Cached per-merchant reads (dashboard aggregates and the like) that go stale
 * the moment the merchant's money moves.
 *
 * Every key carries the merchant's current cache version. Flushing just
 * writes a new version, so all of that merchant's entries miss at once and
 * the old ones age out on their TTL. That works on every cache store; tags
 * would need Redis or Memcached. The TTL is only a backstop for writes that
 * skip model events, such as query-builder mass updates.
 */
final class MerchantCache
{
    /**
     * @template TValue
     *
     * @param  Closure(): TValue  $callback
     * @return TValue
     */
    public static function remember(int $merchantId, string $key, int $seconds, Closure $callback): mixed
    {
        return Cache::remember(self::key($merchantId, $key), $seconds, $callback);
    }

    /**
     * Drop everything cached for the merchant. Runs once the surrounding
     * transaction commits, so a reader can't re-cache the old figures
     * between the flush and the commit.
     */
    public static function flush(int $merchantId): void
    {
        DB::afterCommit(fn () => Cache::forever(self::versionKey($merchantId), Str::random(12)));
    }

    public static function key(int $merchantId, string $key): string
    {
        $version = Cache::rememberForever(self::versionKey($merchantId), fn (): string => Str::random(12));

        return "merchant:{$merchantId}:{$version}:{$key}";
    }

    private static function versionKey(int $merchantId): string
    {
        return "merchant:{$merchantId}:version";
    }
}
