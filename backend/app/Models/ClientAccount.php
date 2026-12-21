<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ClientAccount extends Model
{
    /** @var list<string> */
    protected $fillable = [
        'public_id',
        'account_number',
        'name',
        'email',
        'phone',
        'location',
        'address',
        'package_name',
        'plan_speed',
        'plan_price',
        'status',
        'notes',
        'created_by',
        'updated_by',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'plan_price' => 'integer',
        ];
    }

    public function serviceRequests(): HasMany
    {
        return $this->hasMany(ServiceRequest::class);
    }
}
