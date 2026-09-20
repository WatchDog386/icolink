<?php

namespace App\Models;

use Database\Factories\SettlementFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Settlement extends Model
{
    /** @use HasFactory<SettlementFactory> */
    use HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'public_id',
        'period',
        'gross',
        'fees',
        'net',
        'currency',
        'status',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'period' => 'date',
            'gross' => 'integer',
            'fees' => 'integer',
            'net' => 'integer',
        ];
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }
}
