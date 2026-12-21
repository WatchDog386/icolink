<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ServiceRequest extends Model
{
    /** @var list<string> */
    protected $fillable = [
        'public_id',
        'source',
        'name',
        'phone',
        'email',
        'location',
        'address',
        'reason',
        'topic',
        'message',
        'package_id',
        'package_name',
        'plan_speed',
        'plan_price',
        'status',
        'admin_notes',
        'client_account_id',
        'contacted_at',
        'closed_at',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'plan_price' => 'integer',
            'contacted_at' => 'datetime',
            'closed_at' => 'datetime',
        ];
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(InternetPackage::class, 'package_id');
    }

    public function clientAccount(): BelongsTo
    {
        return $this->belongsTo(ClientAccount::class);
    }
}
