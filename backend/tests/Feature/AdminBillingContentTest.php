<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\BlogPost;
use App\Models\Invoice;
use App\Models\PortfolioItem;
use App\Models\Receipt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminBillingContentTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsAdmin(): User
    {
        $admin = User::factory()->create(['is_platform_admin' => true]);
        Sanctum::actingAs($admin);

        return $admin;
    }

    private function invoicePayload(array $overrides = []): array
    {
        return array_merge([
            'customer_name' => 'Jane Mwangi',
            'customer_email' => 'jane@example.com',
            'customer_phone' => '+254700000001',
            'customer_location' => 'Nakuru',
            'plan_name' => 'Home Fiber 50',
            'plan_price' => 350_000,
            'plan_speed' => '50 Mbps',
            'items' => [
                ['description' => 'Home Fiber 50', 'quantity' => 1, 'unit_price' => 350_000],
                ['description' => 'Router', 'quantity' => 1, 'unit_price' => 50_000],
            ],
            'tax_rate' => 16,
            'discount' => 5_000,
            'discount_type' => 'fixed',
            'status' => 'pending',
            'due_date' => '2026-12-31',
            'payment_method' => 'mobile_money',
        ], $overrides);
    }

    public function test_invoice_crud_calculates_totals_and_audits_actions(): void
    {
        $this->actingAsAdmin();

        $response = $this->postJson('/api/v1/admin/invoices', $this->invoicePayload())
            ->assertCreated()
            ->assertJsonPath('data.customer_name', 'Jane Mwangi')
            ->assertJsonPath('data.subtotal', 400_000)
            ->assertJsonPath('data.tax_amount', 64_000)
            ->assertJsonPath('data.total_amount', 459_000)
            ->assertJsonPath('data.balance_due', 459_000)
            ->assertJsonPath('data.status', 'pending');

        $this->assertMatchesRegularExpression('/^INV-'.now()->format('Ym').'-\d{4}$/', $response->json('data.invoice_number'));
        $id = $response->json('data.id');
        $this->assertStringStartsWith('inv_', $id);
        $this->assertDatabaseHas('audit_logs', ['action' => 'platform.invoice.created', 'resource' => $id]);

        $this->getJson('/api/v1/admin/invoices?search=Jane')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.total', 1);

        $this->patchJson("/api/v1/admin/invoices/{$id}", [
            'status' => 'paid',
            'notes' => 'Paid in full',
        ])->assertOk()
            ->assertJsonPath('data.status', 'paid')
            ->assertJsonPath('data.amount_paid', 459_000)
            ->assertJsonPath('data.balance_due', 0)
            ->assertJsonPath('data.notes', 'Paid in full');

        $this->assertNotNull(Invoice::first()->paid_at);
        $this->assertDatabaseHas('audit_logs', ['action' => 'platform.invoice.updated', 'resource' => $id]);

        $this->postJson("/api/v1/admin/invoices/{$id}/receipt")
            ->assertCreated()
            ->assertJsonPath('data.invoice_number', $response->json('data.invoice_number'))
            ->assertJsonPath('data.status', 'paid')
            ->assertJsonPath('data.total', 459_000)
            ->assertJsonPath('data.amount_paid', 459_000)
            ->assertJsonPath('data.balance', 0);

        $this->assertDatabaseHas('receipts', ['invoice_number' => $response->json('data.invoice_number')]);

        $this->deleteJson("/api/v1/admin/invoices/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('invoices', ['public_id' => $id]);
    }

    public function test_invoice_can_be_marked_paid_directly(): void
    {
        $this->actingAsAdmin();
        $id = $this->postJson('/api/v1/admin/invoices', $this->invoicePayload())->json('data.id');

        $this->postJson("/api/v1/admin/invoices/{$id}/mark-paid", [
            'payment_method' => 'bank_transfer',
            'payment_reference' => 'BANK-991',
        ])->assertOk()
            ->assertJsonPath('data.status', 'paid')
            ->assertJsonPath('data.balance_due', 0)
            ->assertJsonPath('data.payment_history.0.reference', 'BANK-991');

        $this->assertDatabaseHas('audit_logs', ['action' => 'platform.invoice.paid', 'resource' => $id]);
    }

    public function test_receipts_support_partial_payments_mark_paid_and_refunds(): void
    {
        $this->actingAsAdmin();

        $response = $this->postJson('/api/v1/admin/receipts', [
            'customer_name' => 'Peter Otieno',
            'customer_email' => 'peter@example.com',
            'service_description' => 'Home Fiber 50 - monthly',
            'items' => [['description' => 'Home Fiber 50', 'quantity' => 1, 'unit_price' => 350_000]],
            'amount_paid' => 100_000,
            'status' => 'issued',
            'payment_reference' => 'MPESA-1',
        ])->assertCreated()
            ->assertJsonPath('data.total', 350_000)
            ->assertJsonPath('data.amount_paid', 100_000)
            ->assertJsonPath('data.balance', 250_000)
            ->assertJsonPath('data.status', 'issued');

        $id = $response->json('data.id');
        $this->assertMatchesRegularExpression('/^RCP-'.now()->format('Ym').'-\d{4}$/', $response->json('data.receipt_number'));

        $this->postJson("/api/v1/admin/receipts/{$id}/mark-paid")->assertOk()
            ->assertJsonPath('data.status', 'paid')
            ->assertJsonPath('data.balance', 0)
            ->assertJsonPath('data.amount_paid', 350_000);

        $this->postJson("/api/v1/admin/receipts/{$id}/refund", [
            'refund_amount' => 120_000,
            'refund_reason' => 'Service downgrade',
        ])->assertOk()
            ->assertJsonPath('data.status', 'refunded')
            ->assertJsonPath('data.refund_amount', 120_000)
            ->assertJsonPath('data.refund_reason', 'Service downgrade');

        $this->assertNotNull(Receipt::first()->refunded_at);
        $this->deleteJson("/api/v1/admin/receipts/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('receipts', ['public_id' => $id]);
    }

    public function test_blog_posts_generate_slugs_and_can_be_published(): void
    {
        $this->actingAsAdmin();

        $response = $this->postJson('/api/v1/admin/blog-posts', [
            'title' => 'Fast Home Internet in Nakuru',
            'category' => 'Internet basics',
            'content' => 'Everything you need to know about choosing a fibre plan for your home.',
            'status' => 'draft',
        ])->assertCreated()
            ->assertJsonPath('data.slug', 'fast-home-internet-in-nakuru')
            ->assertJsonPath('data.status', 'draft');

        $id = $response->json('data.id');
        $this->assertNotEmpty($response->json('data.excerpt'));

        $this->patchJson("/api/v1/admin/blog-posts/{$id}", [
            'title' => 'Faster Home Internet in Nakuru',
            'status' => 'published',
        ])->assertOk()
            ->assertJsonPath('data.slug', 'faster-home-internet-in-nakuru')
            ->assertJsonPath('data.status', 'published');

        $this->assertNotNull(BlogPost::first()->published_at);

        $this->patchJson("/api/v1/admin/blog-posts/{$id}", [
            'slug' => 'custom-nakuru-fibre-guide',
        ])->assertOk()->assertJsonPath('data.slug', 'custom-nakuru-fibre-guide');

        $this->getJson('/api/v1/admin/blog-posts?status=published&category=Internet basics')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->deleteJson("/api/v1/admin/blog-posts/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('blog_posts', ['public_id' => $id]);
    }

    public function test_portfolio_items_can_be_managed(): void
    {
        $this->actingAsAdmin();

        $response = $this->postJson('/api/v1/admin/portfolio-items', [
            'title' => 'Nakuru CBD Fibre Rollout',
            'category' => 'Fiber Installation',
            'description' => 'Connected 42 shops along Kenyatta Avenue with dedicated fibre.',
            'image_url' => 'https://example.com/rollout.jpg',
            'status' => 'draft',
        ])->assertCreated()
            ->assertJsonPath('data.slug', 'nakuru-cbd-fibre-rollout')
            ->assertJsonPath('data.status', 'draft');

        $id = $response->json('data.id');
        $this->assertNotNull(PortfolioItem::first()->uploaded_at);

        $this->patchJson("/api/v1/admin/portfolio-items/{$id}", [
            'status' => 'published',
        ])->assertOk()->assertJsonPath('data.status', 'published');

        $this->getJson('/api/v1/admin/portfolio-items?status=published')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->deleteJson("/api/v1/admin/portfolio-items/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('portfolio_items', ['public_id' => $id]);
    }

    public function test_overview_reports_billing_and_content_counts(): void
    {
        $this->actingAsAdmin();

        $invoiceId = $this->postJson('/api/v1/admin/invoices', $this->invoicePayload())->json('data.id');
        $this->postJson("/api/v1/admin/invoices/{$invoiceId}/receipt")->assertCreated();
        $this->postJson('/api/v1/admin/blog-posts', [
            'title' => 'Community Network Update',
            'content' => 'A short update from the team about our newest community network.',
            'status' => 'published',
        ])->assertCreated();
        $this->postJson('/api/v1/admin/portfolio-items', [
            'title' => 'CCTV Project',
            'description' => 'Installed a six-camera CCTV system at a retail shop.',
            'status' => 'published',
        ])->assertCreated();

        $this->getJson('/api/v1/admin/overview')
            ->assertOk()
            ->assertJsonPath('billing.invoices', 1)
            ->assertJsonPath('billing.outstanding_amount', 459_000)
            ->assertJsonPath('billing.receipts', 1)
            ->assertJsonPath('content.blog_posts', 1)
            ->assertJsonPath('content.published_blog_posts', 1)
            ->assertJsonPath('content.portfolio_items', 1)
            ->assertJsonPath('content.published_portfolio_items', 1)
            ->assertJsonCount(1, 'recent_invoices')
            ->assertJsonCount(1, 'recent_receipts')
            ->assertJsonCount(1, 'recent_blog_posts')
            ->assertJsonCount(1, 'recent_portfolio_items')
            ->assertJsonCount(6, 'billing_series');
    }

    public function test_new_admin_endpoints_stay_hidden_from_merchants(): void
    {
        Sanctum::actingAs(User::factory()->create(['is_platform_admin' => false]));

        $this->getJson('/api/v1/admin/invoices')->assertNotFound();
        $this->getJson('/api/v1/admin/receipts')->assertNotFound();
        $this->getJson('/api/v1/admin/blog-posts')->assertNotFound();
        $this->getJson('/api/v1/admin/portfolio-items')->assertNotFound();

        $this->assertSame(0, AuditLog::count());
    }
}
