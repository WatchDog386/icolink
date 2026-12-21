<?php

namespace App\Models;

use Database\Factories\PaymentLinkFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PaymentLink extends Model
{
    /** @use HasFactory<PaymentLinkFactory> */
    use HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'livemode',
        'public_id',
        'title',
        'description',
        'amount',
        'currency',
        'uses',
        'status',
        'expires_at',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'livemode' => 'boolean',
            'amount' => 'integer',
            'uses' => 'integer',
            'expires_at' => 'date',
        ];
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    /** Whether customers can still pay through it. */
    public function isOpen(): bool
    {
        return $this->status === 'active'
            && ($this->expires_at === null || ! $this->expires_at->endOfDay()->isPast());
    }

    /** Where customers pay: ICOLINK's hosted page for this link. */
    public function url(): string
    {
        return rtrim((string) config('app.frontend_url'), '/').'/pay/'.$this->public_id;
    }
}
