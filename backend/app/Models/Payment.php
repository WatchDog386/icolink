<?php

namespace App\Models;

use App\Models\Concerns\FlushesMerchantCache;
use Database\Factories\PaymentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Payment extends Model
{
    /** @use HasFactory<PaymentFactory> */
    use FlushesMerchantCache, HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'livemode',
        'customer_id',
        'payment_link_id',
        'reference',
        'access_code',
        'provider_reference',
        'amount',
        'fee_amount',
        'net_amount',
        'currency',
        'provider',
        'status',
        'paid_at',
        'settlement_id',
        'checkout_url',
        'idempotency_key',
        'meta',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'livemode' => 'boolean',
            'amount' => 'integer',
            'fee_amount' => 'integer',
            'net_amount' => 'integer',
            'meta' => 'array',
            'paid_at' => 'datetime',
        ];
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    /** The settlement that paid this payment out to the business. */
    public function settlement(): BelongsTo
    {
        return $this->belongsTo(Settlement::class);
    }

    /** The payment link this was paid through, if any. */
    public function paymentLink(): BelongsTo
    {
        return $this->belongsTo(PaymentLink::class);
    }

    /** TrioPay's hosted checkout page for this payment. */
    public function hostedCheckoutUrl(): string
    {
        return rtrim((string) config('app.frontend_url'), '/').'/pay/'.$this->access_code;
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function journalLines(): HasMany
    {
        return $this->hasMany(JournalLine::class);
    }

    public function refunds(): HasMany
    {
        return $this->hasMany(Refund::class);
    }
}
