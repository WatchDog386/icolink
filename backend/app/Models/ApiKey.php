<?php

namespace App\Models;

use Database\Factories\ApiKeyFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ApiKey extends Model
{
    /** @use HasFactory<ApiKeyFactory> */
    use HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'created_by',
        'label',
        'prefix',
        'key_hash',
        'lookup_hash',
        'env',
        'status',
        'last_used_at',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'last_used_at' => 'datetime',
        ];
    }

    /** @var list<string> */
    protected $hidden = ['key_hash', 'lookup_hash'];

    /**
     * The indexed lookup hash of a secret key. Keys are long random strings,
     * so SHA-256 is enough; bcrypt (key_hash) is kept for keys issued before.
     */
    public static function lookupHash(string $secret): string
    {
        return hash('sha256', $secret);
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }
}
