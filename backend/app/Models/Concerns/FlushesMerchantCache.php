<?php

namespace App\Models\Concerns;

use App\Support\MerchantCache;
use Illuminate\Database\Eloquent\Model;

/**
 * For records that feed a merchant's cached dashboard figures: saving or
 * deleting one flushes that merchant's cache, so the next read is fresh.
 */
trait FlushesMerchantCache
{
    protected static function bootFlushesMerchantCache(): void
    {
        $flush = function (Model $model): void {
            if ($model->getAttribute('merchant_id') !== null) {
                MerchantCache::flush((int) $model->getAttribute('merchant_id'));
            }
        };

        static::saved($flush);
        static::deleted($flush);
    }
}
