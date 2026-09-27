<?php

namespace App\Models;

use App\Models\Concerns\FlushesMerchantCache;
use Database\Factories\DisputeFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Dispute extends Model
{
    /** @use HasFactory<DisputeFactory> */
    use FlushesMerchantCache, HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'payment_id',
        'public_id',
        'customer_email',
        'amount',
        'currency',
        'status',
        'reason',
        'respond_by',
        'evidence',
        'responded_at',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'respond_by' => 'date',
            'responded_at' => 'datetime',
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
