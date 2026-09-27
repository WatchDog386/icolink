<?php

namespace App\Models;

use App\Models\Concerns\FlushesMerchantCache;
use Database\Factories\PayoutFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payout extends Model
{
    /** @use HasFactory<PayoutFactory> */
    use FlushesMerchantCache, HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'livemode',
        'requested_by',
        'recipient_id',
        'public_id',
        'amount',
        'currency',
        'channel',
        'reason',
        'provider_reference',
        'failure_reason',
        'dispatched_at',
        'awaiting_operator',
        'status',
        'settled_at',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'dispatched_at' => 'datetime',
            'awaiting_operator' => 'boolean',
            'livemode' => 'boolean',
            'amount' => 'integer',
            'settled_at' => 'datetime',
        ];
    }

    /** Who the transfer is to; null for transfers made before recipients were kept. */
    public function recipient(): BelongsTo
    {
        return $this->belongsTo(TransferRecipient::class);
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }
}
