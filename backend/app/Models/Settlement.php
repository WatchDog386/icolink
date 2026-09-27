<?php

namespace App\Models;

use App\Models\Concerns\FlushesMerchantCache;
use Database\Factories\SettlementFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Settlement extends Model
{
    /** @use HasFactory<SettlementFactory> */
    use FlushesMerchantCache, HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'payout_account_id',
        'kind',
        'public_id',
        'period',
        'gross',
        'fees',
        'deductions',
        'net',
        'currency',
        'status',
        'reference',
        'failure_reason',
        'dispatched_at',
        'awaiting_operator',
        'settled_at',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'dispatched_at' => 'datetime',
            'awaiting_operator' => 'boolean',
            'period' => 'date',
            'gross' => 'integer',
            'fees' => 'integer',
            'net' => 'integer',
            'deductions' => 'integer',
            'settled_at' => 'datetime',
        ];
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    /** Where this settlement was paid. */
    public function payoutAccount(): BelongsTo
    {
        return $this->belongsTo(PayoutAccount::class);
    }

    /** The payments this settlement paid out. */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}
