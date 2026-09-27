<?php

namespace App\Models;

use Database\Factories\TransferRecipientFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Someone a business sends transfers to: an M-Pesa or Airtel Money number,
 * or a bank account.
 */
class TransferRecipient extends Model
{
    /** @use HasFactory<TransferRecipientFactory> */
    use HasFactory;

    /** @var list<string> */
    public const TYPES = ['mpesa', 'airtel', 'bank'];

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'public_id',
        'name',
        'type',
        'account',
        'bank',
    ];

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    /** How the recipient reads on a transfer: "M-Pesa · 254712000204 · Wanjiku Farms". */
    public function describe(): string
    {
        $channel = match ($this->type) {
            'mpesa' => 'M-Pesa',
            'airtel' => 'Airtel Money',
            default => $this->bank ?? 'Bank',
        };

        return mb_substr("{$channel} · {$this->account} · {$this->name}", 0, 64);
    }
}
