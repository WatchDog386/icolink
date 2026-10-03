<?php

namespace App\Models;

use Database\Factories\ComplianceProfileFactory;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * A business's activation application, modelled on Paystack's compliance
 * form: Profile, Contact, Owners, Documents (registered businesses only),
 * Account and Service agreement.
 */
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
        'legal_name',
        'size',
        'annual_volume',
        'description',
        'business_type',
        'registration_type',
        'registration_number',
        'registration_date',
        'tax_pin',
        'vat_number',
        'contact_name',
        'contact_email',
        'contact_phone',
        'support_email',
        'dispute_email',
        'address',
        'city',
        'county',
        'postal_code',
        'registered_address_same',
        'registered_address',
        'website',
        'twitter',
        'facebook',
        'instagram',
        'settlement_method',
        'settlement_currency',
        'bank_name',
        'account_name',
        'account_number',
        'branch_code',
        'account_type',
        'mpesa_number',
        'terms_accepted',
        'privacy_accepted',
        'aml_acknowledged',
        'data_processing_accepted',
        'signatory_name',
        'signatory_title',
        'status',
        'submitted_at',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'registration_date' => 'date:Y-m-d',
            'registered_address_same' => 'boolean',
            'terms_accepted' => 'boolean',
            'privacy_accepted' => 'boolean',
            'aml_acknowledged' => 'boolean',
            'data_processing_accepted' => 'boolean',
            'submitted_at' => 'datetime',
        ];
    }

    /** @var list<string> */
    public const BUSINESS_TYPES = ['starter', 'registered'];

    /** How a registered Kenyan business is constituted; it decides the documents asked for. */
    public const REGISTRATION_TYPES = ['sole_proprietorship', 'partnership', 'limited_company', 'ngo'];

    /** @var list<string> */
    public const SIZES = ['1-5', '6-20', '21-50', '51-200', '200+'];

    /** Annual projected sales volume bands. A starter business is capped at KES 600,000. */
    public const ANNUAL_VOLUMES = ['under_600k', '600k_5m', '5m_20m', '20m_100m', '100m_1b', 'over_1b'];

    /** @var list<string> */
    public const SETTLEMENT_METHODS = ['bank', 'mpesa'];

    /** @var list<string> */
    public const SETTLEMENT_CURRENCIES = ['KES', 'UGX', 'TZS', 'RWF', 'USD'];

    /** @var list<string> */
    public const ACCOUNT_TYPES = ['current', 'savings'];

    /**
     * Bank codes the form offers, and their names (src/lib/compliance.ts).
     *
     * @var array<string, string>
     */
    public const BANKS = [
        'absa' => 'Absa Bank Kenya',
        'access' => 'Access Bank Kenya',
        'boa' => 'Bank of Africa Kenya',
        'baroda' => 'Bank of Baroda Kenya',
        'boi' => 'Bank of India',
        'citi' => 'Citibank Kenya',
        'consolidated' => 'Consolidated Bank of Kenya',
        'coop' => 'Co-operative Bank of Kenya',
        'credit' => 'Credit Bank',
        'dbk' => 'Development Bank of Kenya',
        'dtb' => 'Diamond Trust Bank',
        'dib' => 'DIB Bank Kenya',
        'ecobank' => 'Ecobank Kenya',
        'equity' => 'Equity Bank Kenya',
        'family' => 'Family Bank',
        'fcb' => 'First Community Bank',
        'gulf' => 'Gulf African Bank',
        'hfc' => 'HFC (HF Group)',
        'im' => 'I&M Bank',
        'kcb' => 'KCB Bank Kenya',
        'kingdom' => 'Kingdom Bank',
        'mayfair' => 'Mayfair CIB Bank',
        'nbk' => 'National Bank of Kenya',
        'ncba' => 'NCBA Bank Kenya',
        'paramount' => 'Paramount Bank',
        'postbank' => 'Postbank',
        'premier' => 'Premier Bank Kenya',
        'prime' => 'Prime Bank',
        'sbm' => 'SBM Bank Kenya',
        'sidian' => 'Sidian Bank',
        'stanbic' => 'Stanbic Bank Kenya',
        'standard' => 'Standard Chartered Bank Kenya',
        'uba' => 'UBA Kenya',
        'victoria' => 'Victoria Commercial Bank',
    ];

    /**
     * Answers every application needs, whatever the business type.
     *
     * @var list<string>
     */
    public const REQUIRED = [
        'country', 'industry', 'category', 'trading_name', 'size', 'annual_volume', 'description', 'business_type',
        'contact_name', 'contact_email', 'contact_phone', 'support_email', 'address', 'city', 'county',
        'settlement_method', 'signatory_name', 'signatory_title',
    ];

    /**
     * The tax number is asked of registered businesses too, but a Kenyan one
     * may leave its KRA PIN blank for now: see requiredFields.
     *
     * @var list<string>
     */
    public const REGISTERED_REQUIRED = [
        'legal_name', 'registration_type', 'registration_number', 'registration_date', 'registered_address_same',
    ];

    /** @var list<string> */
    public const BANK_REQUIRED = ['bank_name', 'account_name', 'account_number', 'branch_code', 'account_type', 'settlement_currency'];

    /** @var list<string> */
    public const MPESA_REQUIRED = ['mpesa_number', 'account_name'];

    /** @var list<string> */
    public const DECLARATIONS = [
        'terms_accepted', 'privacy_accepted', 'aml_acknowledged', 'data_processing_accepted',
    ];

    /**
     * Documents each registration type must upload, per Paystack's Kenyan
     * requirements. A starter business uploads only its owner's ID. The KRA
     * PIN certificate is optional for now, like the PIN itself.
     *
     * @var array<string, list<string>>
     */
    public const REQUIRED_DOCUMENTS = [
        'sole_proprietorship' => ['business_registration_certificate'],
        'partnership' => ['business_registration_certificate'],
        'limited_company' => ['certificate_of_incorporation', 'cr12'],
        'ngo' => ['certificate_of_incorporation', 'board_resolution'],
    ];

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    /** Owners, partners, directors, shareholders or trustees. */
    public function people(): HasMany
    {
        return $this->hasMany(CompliancePerson::class)->orderBy('id');
    }

    /** Every uploaded file: the business's own and each person's ID. */
    public function documents(): HasMany
    {
        return $this->hasMany(ComplianceDocument::class)->orderBy('id');
    }

    public function isRegistered(): bool
    {
        return $this->business_type === 'registered';
    }

    /**
     * The owner can change answers while drafting, or after operations send
     * the application back. Under review, and once live, it is locked.
     */
    public function isEditable(): bool
    {
        return in_array($this->status, ['draft', 'rejected'], true)
            && $this->merchant?->status !== 'active';
    }

    /**
     * Answers this application must have, given its business type and how it
     * wants to be paid.
     *
     * @return list<string>
     */
    public function requiredFields(): array
    {
        $fields = self::REQUIRED;

        if ($this->isRegistered()) {
            $fields = [...$fields, ...self::REGISTERED_REQUIRED];
            // The KRA PIN is optional for now; other countries' tax numbers aren't.
            if (strtoupper((string) ($this->country ?: 'KE')) !== 'KE') {
                $fields[] = 'tax_pin';
            }
            if ($this->registered_address_same === false) {
                $fields[] = 'registered_address';
            }
        }

        $fields = match ($this->settlement_method) {
            'bank' => [...$fields, ...self::BANK_REQUIRED],
            'mpesa' => [...$fields, ...self::MPESA_REQUIRED],
            default => $fields,
        };

        return array_values(array_unique($fields));
    }

    /** @return list<string> */
    public function requiredDocuments(): array
    {
        return $this->isRegistered() ? (self::REQUIRED_DOCUMENTS[$this->registration_type] ?? []) : [];
    }

    /**
     * Everything still standing between this application and submission:
     * blank answers, declarations not accepted, and codes for the people and
     * documents sections ("people", "people.{id}.{field}", "documents.{type}").
     *
     * @return list<string>
     */
    public function missingFields(): array
    {
        $missing = [];
        foreach ($this->requiredFields() as $field) {
            if (self::isBlank($this->{$field})) {
                $missing[] = $field;
            }
        }

        // Paystack settles a registered business only to a corporate bank account.
        if ($this->isRegistered() && $this->settlement_method === 'mpesa') {
            $missing[] = 'settlement_method';
        }

        foreach (self::DECLARATIONS as $field) {
            if (! $this->{$field}) {
                $missing[] = $field;
            }
        }

        $this->loadMissing(['people.documents', 'documents']);

        /** @var Collection<int, CompliancePerson> $people */
        $people = $this->people;
        if (! $this->peopleAreSufficient($people)) {
            $missing[] = 'people';
        }
        foreach ($people as $person) {
            foreach ($person->missingFields() as $field) {
                $missing[] = "people.{$person->id}.{$field}";
            }
        }

        $uploaded = $this->documents->whereNull('compliance_person_id')->pluck('type')->all();
        foreach ($this->requiredDocuments() as $type) {
            if (! in_array($type, $uploaded, true)) {
                $missing[] = "documents.{$type}";
            }
        }

        return $missing;
    }

    /**
     * Who must be on the application: the one owner of a starter business or
     * sole proprietorship, at least two partners, at least one director of a
     * company, and at least one trustee of a non-profit.
     *
     * @param  Collection<int, CompliancePerson>  $people
     */
    public function peopleAreSufficient(Collection $people): bool
    {
        if (! $this->isRegistered()) {
            return $people->count() === 1;
        }

        return match ($this->registration_type) {
            'sole_proprietorship' => $people->count() === 1,
            'partnership' => $people->count() >= 2,
            'limited_company' => $people->whereIn('role', ['director', 'director_shareholder'])->isNotEmpty(),
            default => $people->isNotEmpty(),
        };
    }

    /** A blank answer; false is an answer, not a blank. */
    public static function isBlank(mixed $value): bool
    {
        if (is_bool($value)) {
            return false;
        }

        return $value === null || trim((string) $value) === '';
    }
}
