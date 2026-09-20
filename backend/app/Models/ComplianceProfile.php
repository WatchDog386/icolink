<?php

namespace App\Models;

use Database\Factories\ComplianceProfileFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ComplianceProfile extends Model
{
    /** @use HasFactory<ComplianceProfileFactory> */
    use HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'country',
        'industry',
        'category',
        'trading_name',
        'size',
        'annual_volume',
        'description',
        'business_type',
        'contact_name',
        'contact_email',
        'contact_phone',
        'address',
        'website',
        'owner_name',
        'owner_id_type',
        'owner_id_number',
        'owner_dob',
        'owner_nationality',
        'ownership_percent',
        'bank_name',
        'account_name',
        'account_number',
        'branch_code',
        'account_type',
        'terms_accepted',
        'privacy_accepted',
        'aml_acknowledged',
        'data_processing_accepted',
        'status',
        'submitted_at',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'ownership_percent' => 'integer',
            'terms_accepted' => 'boolean',
            'privacy_accepted' => 'boolean',
            'aml_acknowledged' => 'boolean',
            'data_processing_accepted' => 'boolean',
            'submitted_at' => 'datetime',
        ];
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }
}
