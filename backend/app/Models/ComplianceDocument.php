<?php

namespace App\Models;

use Database\Factories\ComplianceDocumentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

/**
 * A file uploaded with an application, kept on the private local disk: never
 * served publicly, only streamed to the business owner and to operators.
 */
class ComplianceDocument extends Model
{
    /** @use HasFactory<ComplianceDocumentFactory> */
    use HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'compliance_profile_id',
        'compliance_person_id',
        'type',
        'path',
        'original_name',
        'mime_type',
        'size',
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['size' => 'integer'];
    }

    /**
     * The business's own documents, and what they are called.
     *
     * @var array<string, string>
     */
    public const BUSINESS_TYPES = [
        'business_registration_certificate' => 'Business registration certificate',
        'certificate_of_incorporation' => 'Certificate of incorporation',
        'cr12' => 'CR-12',
        'kra_pin_certificate' => 'KRA PIN certificate',
        'board_resolution' => 'Board resolution',
        'partnership_deed' => 'Partnership deed',
        'memorandum_articles' => 'Memorandum and articles of association',
        'business_permit' => 'Single business permit',
        'operating_licence' => 'Operating licence',
        'proof_of_address' => 'Proof of address',
    ];

    /**
     * Each person's ID: the front (a passport's photo page) and, for a card,
     * the back.
     *
     * @var array<string, string>
     */
    public const PERSON_TYPES = [
        'id_document' => 'ID document (front)',
        'id_document_back' => 'ID document (back)',
    ];

    public const MAX_KILOBYTES = 5120;

    /** @var list<string> */
    public const MIMES = ['pdf', 'jpg', 'jpeg', 'png'];

    protected static function booted(): void
    {
        // The row and the file go together.
        static::deleted(function (ComplianceDocument $document): void {
            Storage::disk('local')->delete($document->path);
        });
    }

    public function profile(): BelongsTo
    {
        return $this->belongsTo(ComplianceProfile::class, 'compliance_profile_id');
    }

    public function person(): BelongsTo
    {
        return $this->belongsTo(CompliancePerson::class, 'compliance_person_id');
    }

    public function label(): string
    {
        return self::BUSINESS_TYPES[$this->type] ?? self::PERSON_TYPES[$this->type] ?? $this->type;
    }
}
