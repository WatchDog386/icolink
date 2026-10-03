<?php

namespace App\Models;

use Database\Factories\CompliancePersonFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Someone who owns or controls the business: the owner of a starter business
 * or sole proprietorship, a partner, a director or shareholder of a company,
 * or a trustee of a non-profit.
 */
class CompliancePerson extends Model
{
    /** @use HasFactory<CompliancePersonFactory> */
    use HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'compliance_profile_id',
        'role',
        'first_name',
        'last_name',
        'email',
        'phone',
        'dob',
        'nationality',
        'id_type',
        'id_number',
        'kra_pin',
        'address',
        'ownership_percent',
        'is_pep',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'dob' => 'date:Y-m-d',
            'ownership_percent' => 'integer',
            'is_pep' => 'boolean',
        ];
    }

    /** @var list<string> */
    public const ROLES = ['owner', 'partner', 'director', 'shareholder', 'director_shareholder', 'trustee'];

    /** Roles that hold a share of the business, and so must say how much. */
    public const OWNING_ROLES = ['owner', 'partner', 'shareholder', 'director_shareholder'];

    /** @var list<string> */
    public const ID_TYPES = ['national_id', 'passport', 'alien_id'];

    /** IDs with only one side to copy: a passport's photo page. Cards need both. */
    public const SINGLE_PAGE_ID_TYPES = ['passport'];

    /** @var list<string> */
    public const REQUIRED = [
        'first_name', 'last_name', 'phone', 'dob', 'nationality', 'id_type', 'id_number', 'address', 'is_pep',
    ];

    public function profile(): BelongsTo
    {
        return $this->belongsTo(ComplianceProfile::class, 'compliance_profile_id');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(ComplianceDocument::class);
    }

    /** The front of their ID, or a passport's photo page. */
    public function idDocument(): ?ComplianceDocument
    {
        return $this->documents->firstWhere('type', 'id_document');
    }

    public function idDocumentBack(): ?ComplianceDocument
    {
        return $this->documents->firstWhere('type', 'id_document_back');
    }

    /** Whether their ID has a back to copy as well as a front. */
    public function needsIdBack(): bool
    {
        return ! in_array($this->id_type, self::SINGLE_PAGE_ID_TYPES, true);
    }

    /** Whether ID copies must be uploaded; optional for now (config/compliance.php). */
    public static function idCopiesRequired(): bool
    {
        return (bool) config('compliance.require_id_copies');
    }

    /**
     * Details still missing for this person, including a copy of each side of
     * their ID when ID copies are required.
     *
     * @return list<string>
     */
    public function missingFields(): array
    {
        $required = in_array($this->role, self::OWNING_ROLES, true)
            ? [...self::REQUIRED, 'ownership_percent']
            : self::REQUIRED;

        $missing = array_values(array_filter(
            $required,
            fn (string $field): bool => ComplianceProfile::isBlank($this->{$field}),
        ));

        if (! self::idCopiesRequired()) {
            return $missing;
        }
        if ($this->idDocument() === null) {
            $missing[] = 'id_document';
        }
        if ($this->needsIdBack() && $this->idDocumentBack() === null) {
            $missing[] = 'id_document_back';
        }

        return $missing;
    }
}
