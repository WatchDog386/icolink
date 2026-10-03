<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ManagesComplianceProfile;
use App\Http\Controllers\Controller;
use App\Models\ComplianceDocument;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Registration documents and ID copies. Files live on the private local
 * disk and are only ever streamed back to the owner (here) or to an
 * operator reviewing the application.
 */
class ComplianceDocumentController extends Controller
{
    use ManagesComplianceProfile;

    /**
     * Upload a document, replacing any earlier one of the same kind.
     */
    public function store(Request $request): JsonResponse
    {
        $this->authorizeOwner($request);
        $merchant = $this->merchant($request);
        $profile = $this->complianceProfile($merchant);

        if (! $profile->isEditable()) {
            return $this->lockedResponse($merchant);
        }

        $data = $request->validate([
            'type' => ['required', Rule::in([
                ...array_keys(ComplianceDocument::BUSINESS_TYPES),
                ...array_keys(ComplianceDocument::PERSON_TYPES),
            ])],
            'person_id' => ['nullable', 'integer'],
            'file' => ['required', 'file', 'mimes:'.implode(',', ComplianceDocument::MIMES), 'max:'.ComplianceDocument::MAX_KILOBYTES],
        ], [
            'file.mimes' => 'Upload a PDF, JPG or PNG file.',
            'file.max' => 'Files can be up to 5 MB.',
            // PHP refused the file before it reached us (too big for the server, say).
            'file.uploaded' => "That file didn't upload. Try a PDF, JPG or PNG of up to 5 MB.",
        ]);

        $forPerson = array_key_exists($data['type'], ComplianceDocument::PERSON_TYPES);
        $person = null;
        if ($forPerson) {
            if (empty($data['person_id'])) {
                throw ValidationException::withMessages(['person_id' => 'Say whose ID this is.']);
            }
            $person = $profile->people()->findOrFail($data['person_id']);
        }

        // One file per kind (per person, for IDs): a new upload replaces it.
        $profile->documents()
            ->where('type', $data['type'])
            ->where('compliance_person_id', $person?->id)
            ->get()
            ->each->delete();

        $file = $request->file('file');
        $profile->documents()->create([
            'compliance_person_id' => $person?->id,
            'type' => $data['type'],
            'path' => $file->store("compliance/{$merchant->id}", 'local'),
            'original_name' => mb_substr($file->getClientOriginalName(), 0, 255),
            'mime_type' => (string) $file->getMimeType(),
            'size' => (int) $file->getSize(),
        ]);
        $this->audit($request, 'compliance_document_uploaded', "compliance-document:{$data['type']}");

        return $this->profileResponse($profile, 201);
    }

    /**
     * Download a document from this business's application.
     */
    public function show(Request $request, int $id): StreamedResponse
    {
        $this->authorizeOwner($request);
        $profile = $this->complianceProfile($this->merchant($request));
        $document = $profile->documents()->findOrFail($id);

        return Storage::disk('local')->download($document->path, $document->original_name);
    }

    /**
     * Remove a document.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->authorizeOwner($request);
        $merchant = $this->merchant($request);
        $profile = $this->complianceProfile($merchant);

        if (! $profile->isEditable()) {
            return $this->lockedResponse($merchant);
        }

        $profile->documents()->findOrFail($id)->delete();

        return $this->profileResponse($profile);
    }
}
