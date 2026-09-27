<?php

namespace App\Models;

use Database\Factories\MerchantFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Merchant extends Model
{
    /** @use HasFactory<MerchantFactory> */
    use HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'public_id',
        'trading_name',
        'legal_name',
        'email',
        'phone',
        'country',
        'status',
        'review_notes',
        'reviewed_at',
        'reviewed_by',
        'settings',
    ];

    /**
     * Business settings the dashboard's Settings pages edit, with what a
     * business gets until it changes them.
     *
     * @var array<string, array<string, mixed>>
     */
    public const SETTING_DEFAULTS = [
        'contact' => [
            'generalEmail' => '',
            'supportEmail' => '',
            'supportPhone' => '',
            'disputeEmails' => '',
            'website' => '',
        ],
        'notifications' => [
            'successfulPayments' => true,
            'failedPayments' => false,
            'payouts' => true,
            'transfers' => true,
            'refunds' => true,
            'weeklySummary' => true,
            'customerReceipts' => true,
            'customerRefunds' => true,
            'subscriptionReminders' => true,
        ],
        'collections' => [
            'mpesa' => true,
            'airtel' => true,
            'card' => true,
            'pesalink' => false,
            'usd' => false,
            'feeBearer' => 'business',
            'receipts' => true,
        ],
        // daily (T+1), weekly (Mondays), monthly (first business day) or
        // manual (kept in the balance until withdrawn).
        'payouts' => [
            'schedule' => 'daily',
            'receipts' => true,
        ],
        'system' => [
            'timezone' => 'Africa/Nairobi',
            'dateFormat' => 'MMM d, yyyy',
            'currency' => 'KES',
        ],
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['reviewed_at' => 'datetime', 'settings' => 'array'];
    }

    /** The operator who last decided on this merchant's application. */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function customers(): HasMany
    {
        return $this->hasMany(Customer::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function payouts(): HasMany
    {
        return $this->hasMany(Payout::class);
    }

    public function apiKeys(): HasMany
    {
        return $this->hasMany(ApiKey::class);
    }

    public function webhookEndpoints(): HasMany
    {
        return $this->hasMany(WebhookEndpoint::class);
    }

    /**
     * Every settings section, saved values over the defaults.
     *
     * @return array<string, array<string, mixed>>
     */
    public function allSettings(): array
    {
        $saved = $this->settings ?? [];
        $all = [];
        foreach (self::SETTING_DEFAULTS as $section => $defaults) {
            $all[$section] = array_merge($defaults, array_intersect_key((array) ($saved[$section] ?? []), $defaults));
        }

        return $all;
    }

    /** One setting, e.g. setting('payouts.schedule'). */
    public function setting(string $path): mixed
    {
        return data_get($this->allSettings(), $path);
    }

    public function payoutAccounts(): HasMany
    {
        return $this->hasMany(PayoutAccount::class);
    }

    public function primaryPayoutAccount(): ?PayoutAccount
    {
        return $this->payoutAccounts()->where('is_primary', true)->first();
    }

    public function complianceProfile(): HasOne
    {
        return $this->hasOne(ComplianceProfile::class);
    }

    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class);
    }
}
