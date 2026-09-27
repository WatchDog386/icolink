<?php

namespace App\Models;

use Database\Factories\IdempotencyKeyFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Prunable;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IdempotencyKey extends Model
{
    /** @use HasFactory<IdempotencyKeyFactory> */
    use HasFactory, Prunable;

    /** Retries come within minutes; a week is ample. */
    private const KEEP_DAYS = 7;

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'key',
        'request_hash',
        'response_code',
        'response_body',
        'locked_until',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'response_code' => 'integer',
            'response_body' => 'array',
            'locked_until' => 'datetime',
        ];
    }

    /**
     * Keys past their retry window, removed by the scheduled model:prune.
     *
     * @return Builder<static>
     */
    public function prunable(): Builder
    {
        return static::where('created_at', '<', now()->subDays(self::KEEP_DAYS));
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }
}
