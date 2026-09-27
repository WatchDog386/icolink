<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ManagesComplianceProfile;
use App\Http\Controllers\Controller;
use App\Models\CompliancePerson;
use App\Models\ComplianceProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * The owners section: everyone who owns or controls the business. Each
 * person is saved whole, from one card on the form.
 */
class CompliancePersonController extends Controller
{
    use ManagesComplianceProfile;

    /**
     * Add a person to the application.
     */
    public function store(Request $request): JsonResponse
    {
        $this->authorizeOwner($request);
        $merchant = $this->merchant($request);
        $profile = $this->complianceProfile($merchant);

        if (! $profile->isEditable()) {
            return $this->lockedResponse($merchant);
        }

        $data = $this->validatePerson($request, $profile);
        $profile->people()->create($data);
        $this->audit($request, 'compliance_person_added', 'compliance-profile');

        return $this->profileResponse($profile, 201);
    }

    /**
     * Replace a person's details.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $this->authorizeOwner($request);
        $merchant = $this->merchant($request);
        $profile = $this->complianceProfile($merchant);

        if (! $profile->isEditable()) {
            return $this->lockedResponse($merchant);
        }

        $person = $profile->people()->findOrFail($id);
        $person->update($this->validatePerson($request, $profile, $person));

        return $this->profileResponse($profile);
    }

    /**
     * Remove a person, and the copy of their ID with them.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->authorizeOwner($request);
        $merchant = $this->merchant($request);
        $profile = $this->complianceProfile($merchant);

        if (! $profile->isEditable()) {
            return $this->lockedResponse($merchant);
        }

        $person = $profile->people()->findOrFail($id);
        // One by one, so each file is deleted from disk along with its row.
        $person->documents->each->delete();
        $person->delete();
        $this->audit($request, 'compliance_person_removed', 'compliance-profile');

        return $this->profileResponse($profile);
    }

    /**
     * @return array<string, mixed>
     */
    private function validatePerson(Request $request, ComplianceProfile $profile, ?CompliancePerson $person = null): array
    {
        $owning = in_array($request->input('role'), CompliancePerson::OWNING_ROLES, true);

        $data = $request->validate([
            'role' => ['required', Rule::in(CompliancePerson::ROLES)],
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:20'],
            'dob' => ['required', 'date', 'before_or_equal:'.now()->subYears(18)->toDateString()],
            'nationality' => ['required', 'string', 'max:64'],
            'id_type' => ['required', Rule::in(CompliancePerson::ID_TYPES)],
            'id_number' => ['required', 'string', 'max:64'],
            'kra_pin' => ['nullable', 'string', 'regex:/^[A-Z]\d{9}[A-Z]$/i'],
            'address' => ['required', 'string', 'max:2000'],
            'ownership_percent' => [$owning ? 'required' : 'nullable', 'integer', 'min:1', 'max:100'],
            'is_pep' => ['required', 'boolean'],
        ], [
            'dob.before_or_equal' => 'Owners and directors must be at least 18 years old.',
            'kra_pin.regex' => 'Enter a valid KRA PIN, like A012345678Z.',
            'is_pep.required' => 'Tell us whether this person is politically exposed.',
        ]);

        if (! $owning) {
            $data['ownership_percent'] = null;
        }
        if (isset($data['kra_pin'])) {
            $data['kra_pin'] = strtoupper($data['kra_pin']);
        }

        $othersOwn = (int) $profile->people()
            ->when($person, fn ($query) => $query->whereKeyNot($person->id))
            ->sum('ownership_percent');
        if ($othersOwn + (int) ($data['ownership_percent'] ?? 0) > 100) {
            throw ValidationException::withMessages([
                'ownership_percent' => 'Together, everyone listed can own at most 100%. '.(100 - $othersOwn).'% is left.',
            ]);
        }

        return $data;
    }
}
