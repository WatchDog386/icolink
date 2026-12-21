<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InternetPackage extends Model
{
    /** @var list<string> */
    protected $fillable = [
        'public_id',
        'location',
        'name',
        'speed_mbps',
        'price',
        'ideal_for',
        'features',
        'excluded_features',
        'popular',
        'sort_order',
        'status',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'speed_mbps' => 'integer',
            'price' => 'integer',
            'features' => 'array',
            'excluded_features' => 'array',
            'popular' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
