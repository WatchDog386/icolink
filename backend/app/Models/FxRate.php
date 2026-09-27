<?php

namespace App\Models;

use Database\Factories\FxRateFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class FxRate extends Model
{
    /** @use HasFactory<FxRateFactory> */
    use HasFactory;

    /** The whole board, cached for every merchant (FxController). */
    public const CACHE_KEY = 'fx:rates';

    /** Backstop; a saved or deleted rate clears the board immediately. */
    public const CACHE_TTL = 300;

    protected static function booted(): void
    {
        $forget = fn () => Cache::forget(self::CACHE_KEY);
        static::saved($forget);
        static::deleted($forget);
    }

    /** @var list<string> */
    protected $fillable = [
        'pair',
        'from',
        'to',
        'rate',
        'change',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'rate' => 'decimal:6',
            'change' => 'decimal:3',
        ];
    }
}
