<?php

namespace App\Models;

use Database\Factories\FxRateFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FxRate extends Model
{
    /** @use HasFactory<FxRateFactory> */
    use HasFactory;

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
