<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Receipt extends Model
{
    /** @var list<string> */
    protected $fillable = [
        'public_id',
        'receipt_number',
        'invoice_id',
        'invoice_number',
        'customer_name',
        'customer_email',
        'customer_phone',
        'customer_location',
        'items',
        'subtotal',
        'tax_rate',
        'tax_amount',
        'discount',
        'discount_type',
        'total',
        'amount_paid',
        'balance',
        'payment_method',
        'payment_date',
        'receipt_date',
        'status',
        'service_description',
        'plan_name',
        'plan_price',
        'plan_speed',
        'notes',
        'terms',
        'payment_reference',
        'transaction_id',
        'bank_reference',
        'sent_to_customer',
        'sent_via_email',
        'sent_at',
        'send_count',
        'refund_amount',
        'refund_reason',
        'refunded_at',
        'created_by',
        'updated_by',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'items' => 'array',
            'subtotal' => 'integer',
            'tax_rate' => 'float',
            'tax_amount' => 'integer',
            'discount' => 'integer',
            'total' => 'integer',
            'amount_paid' => 'integer',
            'balance' => 'integer',
            'plan_price' => 'integer',
            'send_count' => 'integer',
            'refund_amount' => 'integer',
            'sent_to_customer' => 'boolean',
            'sent_via_email' => 'boolean',
            'payment_date' => 'date',
            'receipt_date' => 'date',
            'sent_at' => 'datetime',
            'refunded_at' => 'datetime',
        ];
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
