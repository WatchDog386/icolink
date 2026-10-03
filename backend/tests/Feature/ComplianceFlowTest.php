<?php

namespace Tests\Feature;

use App\Models\ComplianceDocument;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ComplianceFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
    }

    private function owner(): User
    {
        $merchant = Merchant::factory()->create(['status' => 'pending', 'trading_name' => 'Duka Fresh']);

        return User::factory()->create(['merchant_id' => $merchant->id, 'role' => 'admin']);
    }

    /**
     * Every answer a starter business settling to a bank account gives.
     *
     * @return array<string, mixed>
     */
    private function completeAnswers(): array
    {
        return [
            'country' => 'KE',
            'industry' => 'retail',
            'category' => 'groceries',
            'trading_name' => 'Duka Fresh Markets',
            'size' => '6-20',
            'annual_volume' => 'under_600k',
            'description' => 'Fruit and vegetables delivered across Nairobi.',
            'business_type' => 'starter',
            'contact_name' => 'Grace Wanjiru',
            'contact_email' => 'grace@dukafresh.co.ke',
            'contact_phone' => '+254712000204',
            'support_email' => 'help@dukafresh.co.ke',
            'address' => 'Westlands Avenue',
            'city' => 'Nairobi',
            'county' => 'Nairobi',
            'settlement_method' => 'bank',
            'settlement_currency' => 'KES',
            'bank_name' => 'equity',
            'account_name' => 'Grace Wanjiru',
            'account_number' => '0123456789',
            'branch_code' => '068',
            'account_type' => 'current',
            'terms_accepted' => true,
            'privacy_accepted' => true,
            'aml_acknowledged' => true,
            'data_processing_accepted' => true,
            'signatory_name' => 'Grace Wanjiru',
            'signatory_title' => 'Owner',
        ];
    }

    /** @return array<string, mixed> */
    private function person(array $overrides = []): array
    {
        return [
            'role' => 'owner',
            'first_name' => 'Grace',
            'last_name' => 'Wanjiru',
            'email' => 'grace@dukafresh.co.ke',
            'phone' => '+254712000204',
            'dob' => '1990-04-12',
            'nationality' => 'Kenyan',
            'id_type' => 'national_id',
            'id_number' => '12345678',
            'kra_pin' => 'a012345678z',
            'address' => 'Kileleshwa, Nairobi',
            'ownership_percent' => 100,
            'is_pep' => false,
            ...$overrides,
        ];
    }

    private function upload(string $type, ?int $personId = null, ?UploadedFile $file = null): TestResponse
    {
        return $this->post('/api/v1/compliance/documents', array_filter([
            'type' => $type,
            'person_id' => $personId,
            'file' => $file ?? UploadedFile::fake()->create("{$type}.pdf", 120, 'application/pdf'),
        ]), ['Accept' => 'application/json']);
    }

    /** Uploads both sides of a person's national ID. */
    private function uploadId(int $personId): void
    {
        $this->upload('id_document', $personId)->assertCreated();
        $this->upload('id_document_back', $personId)->assertCreated();
    }

    /** Fills in a whole starter application: answers, the owner and their ID. */
    private function completeStarterApplication(): int
    {
        $this->patchJson('/api/v1/compliance', $this->completeAnswers())->assertOk();
        $personId = $this->postJson('/api/v1/compliance/people', $this->person())
            ->assertCreated()
            ->json('data.people.0.id');
        $this->uploadId($personId);

        return $personId;
    }

    public function test_owner_starts_with_an_editable_draft(): void
    {
        Sanctum::actingAs($this->owner());

        $this->getJson('/api/v1/compliance')
            ->assertOk()
            ->assertJsonPath('data.status', 'draft')
            ->assertJsonPath('data.editable', true)
            ->assertJsonPath('data.trading_name', 'Duka Fresh')
            ->assertJsonPath('data.people', [])
            ->assertJsonPath('data.documents', []);
    }

    public function test_team_members_cannot_see_or_change_compliance(): void
    {
        $owner = $this->owner();
        $member = User::factory()->create(['merchant_id' => $owner->merchant_id, 'role' => 'support']);
        Sanctum::actingAs($member);

        $this->getJson('/api/v1/compliance')->assertForbidden();
        $this->patchJson('/api/v1/compliance', ['industry' => 'retail'])->assertForbidden();
        $this->postJson('/api/v1/compliance/submit')->assertForbidden();
        $this->postJson('/api/v1/compliance/people', $this->person())->assertForbidden();
        $this->upload('kra_pin_certificate')->assertForbidden();
    }

    public function test_saving_a_step_stores_answers_and_renames_the_business(): void
    {
        $owner = $this->owner();
        Sanctum::actingAs($owner);

        $this->patchJson('/api/v1/compliance', [
            'trading_name' => 'Duka Fresh Markets',
            'industry' => 'retail',
            'support_email' => 'help@dukafresh.co.ke',
        ])->assertOk()
            ->assertJsonPath('data.industry', 'retail')
            ->assertJsonPath('data.support_email', 'help@dukafresh.co.ke');

        $this->assertDatabaseHas('merchants', ['id' => $owner->merchant_id, 'trading_name' => 'Duka Fresh Markets']);
    }

    public function test_choices_must_be_ones_the_form_offers(): void
    {
        Sanctum::actingAs($this->owner());

        $this->patchJson('/api/v1/compliance', [
            'annual_volume' => 'KES 5,000,000',
            'registration_type' => 'cooperative',
            'settlement_method' => 'cheque',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['annual_volume', 'registration_type', 'settlement_method']);
    }

    public function test_a_kenyan_business_needs_a_valid_kra_pin(): void
    {
        Sanctum::actingAs($this->owner());

        $this->patchJson('/api/v1/compliance', ['country' => 'KE', 'tax_pin' => '12345'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['tax_pin' => 'Enter a valid KRA PIN, like P051234567X.']);

        $this->patchJson('/api/v1/compliance', ['country' => 'KE', 'tax_pin' => 'p051234567x'])
            ->assertOk()
            ->assertJsonPath('data.tax_pin', 'P051234567X');
    }

    public function test_an_incomplete_application_cannot_be_submitted(): void
    {
        Sanctum::actingAs($this->owner());
        $this->patchJson('/api/v1/compliance', ['industry' => 'retail'])->assertOk();

        $response = $this->postJson('/api/v1/compliance/submit');

        $response->assertUnprocessable();
        $this->assertContains('support_email', $response->json('missing'));
        $this->assertContains('settlement_method', $response->json('missing'));
        $this->assertContains('signatory_name', $response->json('missing'));
        $this->assertContains('people', $response->json('missing'));
        $this->assertContains('terms_accepted', $response->json('missing'));
    }

    public function test_id_copies_are_optional_for_now(): void
    {
        Sanctum::actingAs($this->owner());
        $this->patchJson('/api/v1/compliance', $this->completeAnswers())
            ->assertOk()
            ->assertJsonPath('data.id_copies_required', false);
        $this->postJson('/api/v1/compliance/people', $this->person())
            ->assertCreated()
            ->assertJsonPath('data.people.0.missing', []);

        $this->postJson('/api/v1/compliance/submit')->assertOk();
    }

    public function test_the_owner_must_upload_both_sides_of_their_id_when_required(): void
    {
        config(['compliance.require_id_copies' => true]);
        Sanctum::actingAs($this->owner());
        $this->patchJson('/api/v1/compliance', $this->completeAnswers())->assertOk();
        $personId = $this->postJson('/api/v1/compliance/people', $this->person())
            ->assertCreated()
            ->assertJsonPath('data.people.0.kra_pin', 'A012345678Z')
            ->assertJsonPath('data.people.0.missing', ['id_document', 'id_document_back'])
            ->json('data.people.0.id');

        $this->postJson('/api/v1/compliance/submit')
            ->assertUnprocessable()
            ->assertJsonPath('missing', ["people.{$personId}.id_document", "people.{$personId}.id_document_back"]);

        $this->upload('id_document', $personId)
            ->assertCreated()
            ->assertJsonPath('data.people.0.missing', ['id_document_back'])
            ->assertJsonPath('data.people.0.id_document.name', 'id_document.pdf');

        $this->postJson('/api/v1/compliance/submit')
            ->assertUnprocessable()
            ->assertJsonPath('missing', ["people.{$personId}.id_document_back"]);

        $this->upload('id_document_back', $personId)
            ->assertCreated()
            ->assertJsonPath('data.people.0.missing', [])
            ->assertJsonPath('data.people.0.id_document_back.name', 'id_document_back.pdf');

        $this->postJson('/api/v1/compliance/submit')->assertOk();
    }

    public function test_a_passport_needs_only_its_photo_page(): void
    {
        config(['compliance.require_id_copies' => true]);
        Sanctum::actingAs($this->owner());
        $this->patchJson('/api/v1/compliance', $this->completeAnswers())->assertOk();
        $personId = $this->postJson('/api/v1/compliance/people', $this->person(['id_type' => 'passport', 'id_number' => 'AK123456']))
            ->assertCreated()
            ->assertJsonPath('data.people.0.missing', ['id_document'])
            ->json('data.people.0.id');

        $this->upload('id_document', $personId)
            ->assertCreated()
            ->assertJsonPath('data.people.0.missing', []);

        $this->postJson('/api/v1/compliance/submit')->assertOk();
    }

    public function test_bank_details_are_only_required_when_settling_to_a_bank(): void
    {
        Sanctum::actingAs($this->owner());
        $this->completeStarterApplication();

        $this->patchJson('/api/v1/compliance', [
            'settlement_method' => 'mpesa',
            'bank_name' => null,
            'account_number' => null,
            'branch_code' => null,
        ])->assertOk();

        $this->postJson('/api/v1/compliance/submit')
            ->assertUnprocessable()
            ->assertJsonPath('missing', ['mpesa_number']);

        $this->patchJson('/api/v1/compliance', ['mpesa_number' => '+254712000204'])->assertOk();
        $this->postJson('/api/v1/compliance/submit')->assertOk();
    }

    public function test_a_limited_company_needs_registration_details_a_director_and_its_documents(): void
    {
        Sanctum::actingAs($this->owner());
        $this->patchJson('/api/v1/compliance', [
            ...$this->completeAnswers(),
            'business_type' => 'registered',
            'registration_type' => 'limited_company',
            'settlement_method' => 'mpesa',
            'mpesa_number' => '+254712000204',
        ])->assertOk();
        $shareholder = $this->postJson('/api/v1/compliance/people', $this->person(['role' => 'shareholder', 'ownership_percent' => 60]))
            ->assertCreated()
            ->json('data.people.0.id');
        $this->uploadId($shareholder);

        $missing = $this->postJson('/api/v1/compliance/submit')->assertUnprocessable()->json('missing');

        foreach (['legal_name', 'registration_number', 'registration_date', 'registered_address_same'] as $field) {
            $this->assertContains($field, $missing);
        }
        // The KRA PIN and its certificate are optional for now.
        $this->assertNotContains('tax_pin', $missing);
        $this->assertNotContains('documents.kra_pin_certificate', $missing);
        // A registered business settles to a corporate bank account, not M-Pesa.
        $this->assertContains('settlement_method', $missing);
        // A shareholder alone isn't enough: a company needs a director.
        $this->assertContains('people', $missing);
        $this->assertContains('documents.certificate_of_incorporation', $missing);
        $this->assertContains('documents.cr12', $missing);
        $this->assertNotContains('documents.board_resolution', $missing);
    }

    public function test_a_business_outside_kenya_still_needs_its_tax_number(): void
    {
        Sanctum::actingAs($this->owner());
        $this->patchJson('/api/v1/compliance', [
            ...$this->completeAnswers(),
            'country' => 'UG',
            'business_type' => 'registered',
            'registration_type' => 'limited_company',
        ])->assertOk();

        $missing = $this->postJson('/api/v1/compliance/submit')->assertUnprocessable()->json('missing');

        $this->assertContains('tax_pin', $missing);
    }

    public function test_a_complete_limited_company_can_submit(): void
    {
        Sanctum::actingAs($this->owner());
        $this->patchJson('/api/v1/compliance', [
            ...$this->completeAnswers(),
            'business_type' => 'registered',
            'registration_type' => 'limited_company',
            'legal_name' => 'Duka Fresh Markets Limited',
            'registration_number' => 'PVT-AB12CD3',
            'registration_date' => '2021-03-15',
            // No KRA PIN or PIN certificate: both are optional for now.
            'registered_address_same' => false,
            'registered_address' => 'Kenya Re Towers, Upper Hill, Nairobi',
        ])->assertOk();
        $director = $this->postJson('/api/v1/compliance/people', $this->person(['role' => 'director']))
            ->assertCreated()
            ->assertJsonPath('data.people.0.ownership_percent', null)
            ->json('data.people.0.id');
        $this->uploadId($director);
        foreach (['certificate_of_incorporation', 'cr12'] as $type) {
            $this->upload($type)->assertCreated();
        }

        $this->postJson('/api/v1/compliance/submit')
            ->assertOk()
            ->assertJsonPath('data.status', 'in_review')
            ->assertJsonCount(2, 'data.documents');
    }

    public function test_owners_and_directors_must_be_adults(): void
    {
        Sanctum::actingAs($this->owner());

        $this->postJson('/api/v1/compliance/people', $this->person(['dob' => now()->subYears(17)->toDateString()]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['dob' => 'Owners and directors must be at least 18 years old.']);
    }

    public function test_shareholdings_cannot_add_up_to_more_than_the_whole_business(): void
    {
        Sanctum::actingAs($this->owner());
        $this->postJson('/api/v1/compliance/people', $this->person(['role' => 'shareholder', 'ownership_percent' => 70]))
            ->assertCreated();

        $this->postJson('/api/v1/compliance/people', $this->person(['role' => 'shareholder', 'first_name' => 'Otieno', 'ownership_percent' => 40]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['ownership_percent' => 'Together, everyone listed can own at most 100%. 30% is left.']);
    }

    public function test_a_shareholder_must_say_how_much_they_own(): void
    {
        Sanctum::actingAs($this->owner());

        $this->postJson('/api/v1/compliance/people', $this->person(['role' => 'shareholder', 'ownership_percent' => null]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['ownership_percent']);
    }

    public function test_only_pdf_and_image_files_up_to_5mb_are_accepted(): void
    {
        Sanctum::actingAs($this->owner());

        $this->upload('kra_pin_certificate', null, UploadedFile::fake()->create('pin.txt', 10, 'text/plain'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['file' => 'Upload a PDF, JPG or PNG file.']);

        $this->upload('kra_pin_certificate', null, UploadedFile::fake()->create('pin.pdf', 6000, 'application/pdf'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['file' => 'Files can be up to 5 MB.']);
    }

    public function test_an_id_upload_must_name_whose_id_it_is(): void
    {
        Sanctum::actingAs($this->owner());

        $this->upload('id_document')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['person_id' => 'Say whose ID this is.']);
    }

    public function test_a_new_upload_replaces_the_old_file(): void
    {
        Sanctum::actingAs($this->owner());
        $this->upload('kra_pin_certificate')->assertCreated();
        $old = ComplianceDocument::sole();

        $this->upload('kra_pin_certificate', null, UploadedFile::fake()->create('new-pin.pdf', 80, 'application/pdf'))
            ->assertCreated()
            ->assertJsonCount(1, 'data.documents')
            ->assertJsonPath('data.documents.0.name', 'new-pin.pdf');

        Storage::disk('local')->assertMissing($old->path);
        Storage::disk('local')->assertExists(ComplianceDocument::sole()->path);
    }

    public function test_the_owner_can_download_and_remove_a_document(): void
    {
        Sanctum::actingAs($this->owner());
        $this->upload('kra_pin_certificate')->assertCreated();
        $document = ComplianceDocument::sole();

        $this->get("/api/v1/compliance/documents/{$document->id}")
            ->assertOk()
            ->assertDownload('kra_pin_certificate.pdf');

        $this->deleteJson("/api/v1/compliance/documents/{$document->id}")
            ->assertOk()
            ->assertJsonPath('data.documents', []);
        Storage::disk('local')->assertMissing($document->path);
    }

    public function test_another_business_cannot_reach_this_businesss_documents_or_people(): void
    {
        Sanctum::actingAs($this->owner());
        $personId = $this->completeStarterApplication();
        $document = ComplianceDocument::where('type', 'id_document')->sole();

        Sanctum::actingAs($this->owner());

        $this->get("/api/v1/compliance/documents/{$document->id}")->assertNotFound();
        $this->deleteJson("/api/v1/compliance/documents/{$document->id}")->assertNotFound();
        $this->patchJson("/api/v1/compliance/people/{$personId}", $this->person())->assertNotFound();
        $this->deleteJson("/api/v1/compliance/people/{$personId}")->assertNotFound();
    }

    public function test_removing_a_person_removes_their_id(): void
    {
        Sanctum::actingAs($this->owner());
        $personId = $this->completeStarterApplication();
        $documents = ComplianceDocument::all();
        $this->assertCount(2, $documents);

        $this->deleteJson("/api/v1/compliance/people/{$personId}")
            ->assertOk()
            ->assertJsonPath('data.people', []);

        foreach ($documents as $document) {
            $this->assertModelMissing($document);
            Storage::disk('local')->assertMissing($document->path);
        }
    }

    public function test_editing_a_person_replaces_their_details(): void
    {
        Sanctum::actingAs($this->owner());
        $personId = $this->completeStarterApplication();

        $this->patchJson("/api/v1/compliance/people/{$personId}", $this->person(['id_type' => 'passport', 'id_number' => 'AK123456']))
            ->assertOk()
            ->assertJsonPath('data.people.0.id_type', 'passport')
            ->assertJsonPath('data.people.0.id_number', 'AK123456');
    }

    public function test_submitting_locks_the_application_until_review(): void
    {
        $owner = $this->owner();
        Sanctum::actingAs($owner);
        $personId = $this->completeStarterApplication();

        $this->postJson('/api/v1/compliance/submit')
            ->assertOk()
            ->assertJsonPath('data.status', 'in_review')
            ->assertJsonPath('data.editable', false);

        $this->assertDatabaseHas('merchants', ['id' => $owner->merchant_id, 'status' => 'pending']);
        $this->patchJson('/api/v1/compliance', ['industry' => 'hospitality'])->assertConflict();
        $this->postJson('/api/v1/compliance/people', $this->person())->assertConflict();
        $this->deleteJson("/api/v1/compliance/people/{$personId}")->assertConflict();
        $this->upload('kra_pin_certificate')->assertConflict();
    }

    public function test_decline_reopens_the_application_and_approval_locks_it(): void
    {
        $owner = $this->owner();
        Sanctum::actingAs($owner);
        $this->completeStarterApplication();
        $this->postJson('/api/v1/compliance/submit')->assertOk();
        $merchant = Merchant::find($owner->merchant_id);

        Sanctum::actingAs(User::factory()->create(['is_platform_admin' => true]));
        $this->patchJson("/api/v1/admin/merchants/{$merchant->public_id}/status", [
            'status' => 'rejected',
            'reason' => 'The bank account name does not match the business name.',
        ])->assertOk();

        Sanctum::actingAs($owner->fresh());
        $this->getJson('/api/v1/compliance')
            ->assertJsonPath('data.status', 'rejected')
            ->assertJsonPath('data.editable', true)
            ->assertJsonPath('data.review_notes', 'The bank account name does not match the business name.');

        $this->patchJson('/api/v1/compliance', ['account_name' => 'Duka Fresh Markets'])->assertOk();
        $this->postJson('/api/v1/compliance/submit')->assertOk();

        Sanctum::actingAs(User::factory()->create(['is_platform_admin' => true]));
        $this->patchJson("/api/v1/admin/merchants/{$merchant->public_id}/status", ['status' => 'active'])
            ->assertOk();

        Sanctum::actingAs($owner->fresh());
        $this->getJson('/api/v1/compliance')
            ->assertJsonPath('data.status', 'approved')
            ->assertJsonPath('data.editable', false);
    }

    public function test_a_new_business_starts_with_its_name_on_the_application(): void
    {
        $owner = $this->owner();
        Sanctum::actingAs($owner);

        $response = $this->postJson('/api/v1/auth/businesses', [
            'trading_name' => 'Nuru Health',
            'country' => 'KE',
            'password' => 'password',
        ]);

        $response->assertCreated();
        $this->assertStringStartsWith('mch_', $response->json('merchant.id'));
        $this->assertDatabaseHas('compliance_profiles', ['trading_name' => 'Nuru Health', 'status' => 'draft']);
    }

    public function test_sign_up_needs_a_business_name_and_prefills_compliance(): void
    {
        $details = [
            'first_name' => 'Grace',
            'last_name' => 'Wanjiru',
            'email' => 'grace@dukafresh.co.ke',
            'password' => 'correct-horse-battery-staple',
            'country' => 'KE',
            'phone' => '+254712000204',
            'business_type' => 'registered',
            'is_developer' => false,
        ];

        $this->postJson('/api/v1/auth/register', $details)
            ->assertStatus(422)
            ->assertJsonValidationErrors('trading_name');

        $response = $this->postJson('/api/v1/auth/register', $details + ['trading_name' => 'Duka Fresh']);

        $response->assertCreated()
            ->assertJsonPath('user.name', 'Grace Wanjiru')
            ->assertJsonPath('user.merchant.trading_name', 'Duka Fresh');

        $this->assertDatabaseHas('compliance_profiles', [
            'trading_name' => 'Duka Fresh',
            'contact_name' => 'Grace Wanjiru',
            'contact_email' => 'grace@dukafresh.co.ke',
            'support_email' => 'grace@dukafresh.co.ke',
            'contact_phone' => '+254712000204',
            'business_type' => 'registered',
            'status' => 'draft',
        ]);
    }
}
