<?php

namespace Tests\Feature;

use App\Models\ComplianceDocument;
use App\Models\CompliancePerson;
use App\Models\ComplianceProfile;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PlatformAdminTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['is_platform_admin' => true]);
    }

    public function test_merchant_user_cannot_see_the_operator_console(): void
    {
        Sanctum::actingAs(User::factory()->create(['is_platform_admin' => false]));

        // 404 rather than 403: the endpoints stay unadvertised.
        $this->getJson('/api/v1/admin/overview')->assertNotFound();
        $this->getJson('/api/v1/admin/merchants')->assertNotFound();
    }

    public function test_guests_cannot_see_the_operator_console(): void
    {
        $this->getJson('/api/v1/admin/overview')->assertUnauthorized();
    }

    public function test_overview_aggregates_across_every_merchant(): void
    {
        $a = Merchant::factory()->create(['status' => 'active']);
        $b = Merchant::factory()->create(['status' => 'pending']);

        Payment::factory()->create(['merchant_id' => $a->id, 'status' => 'success', 'amount' => 10_000, 'fee_amount' => 150]);
        Payment::factory()->create(['merchant_id' => $b->id, 'status' => 'success', 'amount' => 20_000, 'fee_amount' => 300]);
        Payment::factory()->create(['merchant_id' => $b->id, 'status' => 'failed', 'amount' => 5_000, 'fee_amount' => 0]);

        Sanctum::actingAs($this->admin());

        $this->getJson('/api/v1/admin/overview')
            ->assertOk()
            ->assertJsonPath('volume', 30_000)
            ->assertJsonPath('fees', 450)
            ->assertJsonPath('transactions', 3)
            ->assertJsonPath('merchants.pending', 1);
    }

    public function test_merchants_can_be_searched_and_filtered(): void
    {
        Merchant::factory()->create(['trading_name' => 'Duka Fresh', 'status' => 'active']);
        Merchant::factory()->create(['trading_name' => 'Safiri Travel', 'status' => 'suspended']);

        Sanctum::actingAs($this->admin());

        $this->getJson('/api/v1/admin/merchants?search=Duka')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.trading_name', 'Duka Fresh');

        $this->getJson('/api/v1/admin/merchants?status=suspended')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.trading_name', 'Safiri Travel');
    }

    public function test_status_change_is_applied_and_audited(): void
    {
        $merchant = Merchant::factory()->create(['status' => 'pending']);
        ComplianceProfile::factory()->create(['merchant_id' => $merchant->id, 'status' => 'in_review']);
        $admin = $this->admin();
        Sanctum::actingAs($admin);

        $this->patchJson("/api/v1/admin/merchants/{$merchant->public_id}/status", ['status' => 'active'])
            ->assertOk()
            ->assertJsonPath('status', 'active');

        $this->assertDatabaseHas('merchants', ['id' => $merchant->id, 'status' => 'active']);
        $this->assertDatabaseHas('audit_logs', [
            'merchant_id' => $merchant->id,
            'action' => 'platform.merchant.status',
            'actor' => $admin->email,
        ]);
    }

    public function test_declining_requires_a_reason_the_applicant_can_act_on(): void
    {
        $merchant = Merchant::factory()->create(['status' => 'pending']);
        Sanctum::actingAs($this->admin());

        $this->patchJson("/api/v1/admin/merchants/{$merchant->public_id}/status", ['status' => 'rejected'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('reason');

        $this->patchJson("/api/v1/admin/merchants/{$merchant->public_id}/status", [
            'status' => 'rejected',
            'reason' => 'The uploaded ID is unreadable. Please re-upload a clear photo of both sides.',
        ])->assertOk()->assertJsonPath('status', 'rejected');

        $this->assertDatabaseHas('merchants', [
            'id' => $merchant->id,
            'status' => 'rejected',
            'review_notes' => 'The uploaded ID is unreadable. Please re-upload a clear photo of both sides.',
        ]);
    }

    public function test_approving_needs_no_reason(): void
    {
        $merchant = Merchant::factory()->create(['status' => 'pending']);
        ComplianceProfile::factory()->create(['merchant_id' => $merchant->id, 'status' => 'in_review']);
        Sanctum::actingAs($this->admin());

        $this->patchJson("/api/v1/admin/merchants/{$merchant->public_id}/status", ['status' => 'active'])
            ->assertOk();
    }

    public function test_a_merchant_cannot_go_live_without_a_submitted_application(): void
    {
        $none = Merchant::factory()->create(['status' => 'pending']);
        $draft = Merchant::factory()->create(['status' => 'pending']);
        ComplianceProfile::factory()->create(['merchant_id' => $draft->id, 'status' => 'draft']);
        $declined = Merchant::factory()->create(['status' => 'rejected']);
        ComplianceProfile::factory()->create(['merchant_id' => $declined->id, 'status' => 'rejected']);
        Sanctum::actingAs($this->admin());

        foreach ([$none, $draft, $declined] as $merchant) {
            $this->patchJson("/api/v1/admin/merchants/{$merchant->public_id}/status", ['status' => 'active'])
                ->assertStatus(422)
                ->assertJsonValidationErrors('status');

            $this->assertDatabaseHas('merchants', ['id' => $merchant->id, 'status' => $merchant->status]);
        }
    }

    public function test_a_suspended_merchant_with_an_approved_application_can_be_reinstated(): void
    {
        $merchant = Merchant::factory()->create(['status' => 'suspended']);
        ComplianceProfile::factory()->create(['merchant_id' => $merchant->id, 'status' => 'approved']);
        Sanctum::actingAs($this->admin());

        $this->patchJson("/api/v1/admin/merchants/{$merchant->public_id}/status", ['status' => 'active'])
            ->assertOk()
            ->assertJsonPath('status', 'active');
    }

    public function test_show_returns_the_application_for_review(): void
    {
        $merchant = Merchant::factory()->create(['status' => 'pending']);
        $profile = ComplianceProfile::factory()->create([
            'merchant_id' => $merchant->id,
            'bank_name' => 'Equity Bank',
            'business_type' => 'registered',
            'registration_type' => 'limited_company',
        ]);
        CompliancePerson::factory()->director()->create([
            'compliance_profile_id' => $profile->id,
            'first_name' => 'Grace',
            'last_name' => 'Wanjiru',
        ]);
        ComplianceDocument::factory()->create(['compliance_profile_id' => $profile->id, 'type' => 'cr12']);
        Sanctum::actingAs($this->admin());

        $response = $this->getJson("/api/v1/admin/merchants/{$merchant->public_id}")
            ->assertOk()
            ->assertJsonPath('application.people.0.first_name', 'Grace')
            ->assertJsonPath('application.people.0.role', 'director')
            ->assertJsonPath('application.documents.0.type', 'cr12')
            ->assertJsonPath('application.settlement.bank_name', 'Equity Bank');

        $this->assertContains('documents.certificate_of_incorporation', $response->json('application.missing'));
        $this->assertNotContains('documents.cr12', $response->json('application.missing'));
    }

    public function test_an_operator_can_download_an_application_document(): void
    {
        Storage::fake('local');
        $merchant = Merchant::factory()->create(['status' => 'pending']);
        $profile = ComplianceProfile::factory()->create(['merchant_id' => $merchant->id]);
        $document = ComplianceDocument::factory()->create([
            'compliance_profile_id' => $profile->id,
            'original_name' => 'cr12.pdf',
        ]);
        Storage::disk('local')->put($document->path, '%PDF-1.4');
        $other = Merchant::factory()->create();
        Sanctum::actingAs($this->admin());

        $this->get("/api/v1/admin/merchants/{$merchant->public_id}/documents/{$document->id}")
            ->assertOk()
            ->assertDownload('cr12.pdf');

        // A document is only found under the merchant it belongs to.
        $this->get("/api/v1/admin/merchants/{$other->public_id}/documents/{$document->id}")
            ->assertNotFound();
    }

    public function test_a_merchant_cannot_download_documents_through_the_operator_console(): void
    {
        $merchant = Merchant::factory()->create(['status' => 'pending']);
        $document = ComplianceDocument::factory()->create([
            'compliance_profile_id' => ComplianceProfile::factory()->create(['merchant_id' => $merchant->id])->id,
        ]);
        Sanctum::actingAs(User::factory()->create(['merchant_id' => $merchant->id, 'role' => 'admin']));

        $this->get("/api/v1/admin/merchants/{$merchant->public_id}/documents/{$document->id}")
            ->assertNotFound();
    }

    public function test_status_must_be_one_of_the_known_values(): void
    {
        $merchant = Merchant::factory()->create(['status' => 'pending']);
        Sanctum::actingAs($this->admin());

        $this->patchJson("/api/v1/admin/merchants/{$merchant->public_id}/status", ['status' => 'deleted'])
            ->assertStatus(422);
    }
}
