<?php

namespace App\Models;

use Database\Factories\StorefrontFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Storefront extends Model
{
    /** @use HasFactory<StorefrontFactory> */
    use HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'public_id',
        'name',
        'slug',
        'status',
        'products_count',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'products_count' => 'integer',
        ];
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }
}
