<?php

namespace App\Models;

use App\Models\Concerns\FlushesMerchantCache;
use Database\Factories\RefundFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Refund extends Model
{
    /** @use HasFactory<RefundFactory> */
    use FlushesMerchantCache, HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'livemode',
        'payment_id',
        'requested_by',
        'public_id',
        'amount',
        'currency',
        'type',
        'status',
        'reason',
        'provider_reference',
        'failure_reason',
        'dispatched_at',
        'awaiting_operator',
        'completed_at',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'dispatched_at' => 'datetime',
            'awaiting_operator' => 'boolean',
            'livemode' => 'boolean',
            'amount' => 'integer',
            'completed_at' => 'datetime',
        ];
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function payment(): BelongsTo
    {
        return $this->belongsTo(Payment::class);
    }
}
