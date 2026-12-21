<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invoice extends Model
{
    /** @var list<string> */
    protected $fillable = [
        'public_id',
        'invoice_number',
        'customer_name',
        'customer_email',
        'customer_phone',
        'customer_location',
        'client_account_number',
        'plan_name',
        'plan_price',
        'plan_speed',
        'items',
        'features',
        'connection_type',
        'invoice_date',
        'due_date',
        'status',
        'payment_method',
        'payment_terms',
        'subtotal',
        'tax_rate',
        'tax_amount',
        'discount',
        'discount_type',
        'total_amount',
        'amount_paid',
        'balance_due',
        'notes',
        'terms',
        'paid_at',
        'payment_history',
        'billing_cycle',
        'next_billing_date',
        'sent_to_customer',
        'last_sent_at',
        'send_count',
        'created_by',
        'updated_by',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'items' => 'array',
            'features' => 'array',
            'payment_history' => 'array',
            'plan_price' => 'integer',
            'subtotal' => 'integer',
            'tax_rate' => 'float',
            'tax_amount' => 'integer',
            'discount' => 'integer',
            'total_amount' => 'integer',
            'amount_paid' => 'integer',
            'balance_due' => 'integer',
            'send_count' => 'integer',
            'sent_to_customer' => 'boolean',
            'invoice_date' => 'date',
            'due_date' => 'date',
            'next_billing_date' => 'date',
            'paid_at' => 'datetime',
            'last_sent_at' => 'datetime',
        ];
    }

    public function receipts(): HasMany
    {
        return $this->hasMany(Receipt::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
