<?php

namespace App\Models;

use Database\Factories\PayoutAccountFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

/**
 * Where a business is paid: a bank account, or an M-Pesa Paybill or Till.
 * Settlements go to the primary one.
 */
class PayoutAccount extends Model
{
    /** @use HasFactory<PayoutAccountFactory> */
    use HasFactory;

    /** @var list<string> */
    public const KINDS = ['bank', 'mpesa'];

    /** An M-Pesa phone number, paid by B2C. */
    public const MPESA_PHONE = 'M-Pesa';

    /** @var list<string> */
    public const MPESA_PROVIDERS = [self::MPESA_PHONE, 'M-Pesa Paybill', 'M-Pesa Till'];

    /** @var list<string> */
    protected $fillable = [
        'merchant_id',
        'public_id',
        'kind',
        'provider',
        'account_name',
        'account_number',
        'branch',
        'currency',
        'is_primary',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['is_primary' => 'boolean'];
    }

    /**
     * The business's first payout account, from the settlement details on
     * its approved application. Nothing when it already has one or gave no
     * details.
     */
    public static function fromApplication(ComplianceProfile $profile): ?self
    {
        if (static::where('merchant_id', $profile->merchant_id)->exists()) {
            return null;
        }

        $account = match ($profile->settlement_method) {
            'bank' => $profile->account_number ? [
                'kind' => 'bank',
                'provider' => ComplianceProfile::BANKS[$profile->bank_name] ?? (string) $profile->bank_name,
                'account_number' => $profile->account_number,
                'branch' => $profile->branch_code,
                'currency' => $profile->settlement_currency ?? 'KES',
            ] : null,
            'mpesa' => $profile->mpesa_number ? [
                'kind' => 'mpesa',
                'provider' => self::MPESA_PHONE,
                'account_number' => preg_replace('/\D+/', '', (string) $profile->mpesa_number),
                'branch' => null,
                'currency' => 'KES',
            ] : null,
            default => null,
        };

        if ($account === null) {
            return null;
        }

        return static::create([
            ...$account,
            'merchant_id' => $profile->merchant_id,
            'public_id' => 'pa_'.Str::lower(Str::random(12)),
            'account_name' => (string) ($profile->account_name ?? $profile->legal_name ?? $profile->trading_name),
            'is_primary' => true,
        ]);
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    /** "Equity Bank •••• 9012" */
    public function describe(): string
    {
        return $this->provider.' •••• '.substr($this->account_number, -4);
    }
}
