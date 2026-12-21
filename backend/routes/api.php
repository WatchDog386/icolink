<?php

use App\Http\Controllers\Api\V1\Admin\AuditController as AdminAuditController;
use App\Http\Controllers\Api\V1\Admin\BlogPostController as AdminBlogPostController;
use App\Http\Controllers\Api\V1\Admin\DisbursementController as AdminDisbursementController;
use App\Http\Controllers\Api\V1\Admin\HealthController as AdminHealthController;
use App\Http\Controllers\Api\V1\Admin\InternetPackageController as AdminInternetPackageController;
use App\Http\Controllers\Api\V1\Admin\InvoiceController as AdminInvoiceController;
use App\Http\Controllers\Api\V1\Admin\MerchantController as AdminMerchantController;
use App\Http\Controllers\Api\V1\Admin\OverviewController as AdminOverviewController;
use App\Http\Controllers\Api\V1\Admin\PaymentController as AdminPaymentController;
use App\Http\Controllers\Api\V1\Admin\PortfolioController as AdminPortfolioController;
use App\Http\Controllers\Api\V1\Admin\ReceiptController as AdminReceiptController;
use App\Http\Controllers\Api\V1\Admin\ServiceRequestController as AdminServiceRequestController;
use App\Http\Controllers\Api\V1\Admin\UploadController as AdminUploadController;
use App\Http\Controllers\Api\V1\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\V1\ApiKeyController;
use App\Http\Controllers\Api\V1\AuditLogController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BalanceController;
use App\Http\Controllers\Api\V1\CallbackController;
use App\Http\Controllers\Api\V1\CheckoutController;
use App\Http\Controllers\Api\V1\ComplianceController;
use App\Http\Controllers\Api\V1\ComplianceDocumentController;
use App\Http\Controllers\Api\V1\CompliancePersonController;
use App\Http\Controllers\Api\V1\CustomerController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\DisputeController;
use App\Http\Controllers\Api\V1\FxController;
use App\Http\Controllers\Api\V1\PaymentController;
use App\Http\Controllers\Api\V1\PaymentLinkController;
use App\Http\Controllers\Api\V1\PayoutAccountController;
use App\Http\Controllers\Api\V1\PayoutController;
use App\Http\Controllers\Api\V1\PlanController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\PublicSiteController;
use App\Http\Controllers\Api\V1\RefundController;
use App\Http\Controllers\Api\V1\ReportController;
use App\Http\Controllers\Api\V1\SettingsController;
use App\Http\Controllers\Api\V1\SettlementController;
use App\Http\Controllers\Api\V1\StorefrontController;
use App\Http\Controllers\Api\V1\SubaccountController;
use App\Http\Controllers\Api\V1\SubscriberController;
use App\Http\Controllers\Api\V1\SubscriptionController;
use App\Http\Controllers\Api\V1\TeamController;
use App\Http\Controllers\Api\V1\TerminalController;
use App\Http\Controllers\Api\V1\TransferRecipientController;
use App\Http\Controllers\Api\V1\TwoFactorController;
use App\Http\Controllers\Api\V1\WebhookController;
use Illuminate\Support\Facades\Route;

/*
 * Every route is rate limited. The named limiters (throttle:<name>) are
 * defined in AppServiceProvider and sized in config/rate_limits.php. Throttles
 * sit after authentication so they can count per API key, user or merchant.
 */
Route::prefix('v1')->group(function (): void {
    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:register');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login');

    // Second leg of sign-in. Throttled harder than login because a 6-digit
    // code is a far smaller space than a password.
    Route::post('/auth/two-factor/challenge', [AuthController::class, 'twoFactorChallenge'])
        ->middleware('throttle:two-factor');

    // ICOLINK's hosted checkout and payment links: public, no login.
    Route::middleware('throttle:checkout')->group(function (): void {
        Route::get('/checkout/{code}', [CheckoutController::class, 'show']);
        Route::get('/links/{id}', [CheckoutController::class, 'link']);
        Route::middleware('throttle:checkout-attempts')->group(function (): void {
            Route::post('/checkout/{code}/charge', [CheckoutController::class, 'charge']);
            Route::post('/checkout/{code}/simulate', [CheckoutController::class, 'simulate']);
            Route::post('/links/{id}/pay', [CheckoutController::class, 'payLink']);
        });
    });

    // Public website content and enquiry forms: no login.
    Route::middleware('throttle:checkout')->prefix('public')->group(function (): void {
        Route::get('/blog-posts', [PublicSiteController::class, 'blogPosts']);
        Route::get('/blog-posts/{slug}', [PublicSiteController::class, 'blogPost']);
        Route::get('/portfolio', [PublicSiteController::class, 'portfolioItems']);
        Route::get('/packages', [PublicSiteController::class, 'packages']);
    });
    Route::post('/public/service-requests', [PublicSiteController::class, 'storeRequest'])
        ->middleware('throttle:checkout-attempts');

    Route::middleware('throttle:callbacks')->group(function (): void {
        Route::post('/callbacks/daraja', [CallbackController::class, 'daraja']);
        Route::post('/callbacks/daraja/b2c/result', [CallbackController::class, 'darajaB2cResult']);
        Route::post('/callbacks/daraja/b2c/timeout', [CallbackController::class, 'darajaB2cTimeout']);
        Route::post('/callbacks/airtel', [CallbackController::class, 'airtel']);
        Route::post('/callbacks/card', [CallbackController::class, 'card']);
    });

    // Shared endpoints: Sanctum dashboard token OR a secret (sk_) API key.
    // permission:<ability> applies team roles (App\Support\Permissions).
    Route::middleware(['auth.any', 'throttle:api'])->group(function (): void {
        Route::get('/payments/{id}/verify', [PaymentController::class, 'verify']);
        Route::post('/payments/{id}/simulate', [PaymentController::class, 'simulate'])->middleware('permission:payments.simulate');
        Route::apiResource('payments', PaymentController::class)->only(['index', 'store', 'show'])
            ->middlewareFor('store', ['permission:commerce.manage', 'throttle:payments']);
        Route::apiResource('customers', CustomerController::class)->only(['index', 'store', 'show'])
            ->middlewareFor('store', 'permission:commerce.manage');
        Route::apiResource('refunds', RefundController::class)->only(['index', 'store'])
            ->middlewareFor('store', 'permission:refunds.create');
        Route::apiResource('disputes', DisputeController::class)->only(['index', 'store'])
            ->middlewareFor('store', 'permission:disputes.manage');
        Route::post('/disputes/{id}/respond', [DisputeController::class, 'respond'])->middleware('permission:disputes.manage');
        Route::apiResource('payment-links', PaymentLinkController::class)->only(['index', 'store', 'show'])
            ->middlewareFor('store', 'permission:commerce.manage');

        // Transfers (payouts) and their recipients, from the dashboard or a server.
        Route::apiResource('payouts', PayoutController::class)->only(['index', 'store', 'show'])
            ->middlewareFor('store', 'permission:transfers.create');
        Route::get('/transfer-recipients', [TransferRecipientController::class, 'index']);
        Route::post('/transfer-recipients', [TransferRecipientController::class, 'store'])->middleware('permission:transfers.create');
        Route::delete('/transfer-recipients/{id}', [TransferRecipientController::class, 'destroy'])->middleware('permission:transfers.create');
    });

    // Operator console. Gated by the platform.admin middleware, which
    // answers 404 to everyone else so these routes stay unadvertised.
    Route::middleware(['auth:sanctum', 'platform.admin', 'throttle:api'])->prefix('admin')->group(function (): void {
        Route::get('/overview', [AdminOverviewController::class, 'index']);
        Route::get('/merchants', [AdminMerchantController::class, 'index']);
        Route::get('/merchants/{publicId}', [AdminMerchantController::class, 'show']);
        Route::patch('/merchants/{publicId}/status', [AdminMerchantController::class, 'updateStatus']);
        Route::get('/merchants/{publicId}/documents/{documentId}', [AdminMerchantController::class, 'document'])->whereNumber('documentId');
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::get('/payments', [AdminPaymentController::class, 'index']);
        Route::get('/audit', [AdminAuditController::class, 'index']);
        Route::get('/health', [AdminHealthController::class, 'index']);
        Route::get('/disbursements', [AdminDisbursementController::class, 'index']);
        Route::post('/disbursements/{kind}/{id}', [AdminDisbursementController::class, 'complete'])->whereIn('kind', ['transfer', 'refund', 'settlement']);
        Route::post('/payments/{reference}/review', [AdminDisbursementController::class, 'review']);

        // Operator-managed billing documents.
        Route::get('/invoices', [AdminInvoiceController::class, 'index']);
        Route::post('/invoices', [AdminInvoiceController::class, 'store']);
        Route::get('/invoices/{publicId}', [AdminInvoiceController::class, 'show']);
        Route::match(['put', 'patch'], '/invoices/{publicId}', [AdminInvoiceController::class, 'update']);
        Route::delete('/invoices/{publicId}', [AdminInvoiceController::class, 'destroy']);
        Route::post('/invoices/{publicId}/mark-paid', [AdminInvoiceController::class, 'markPaid']);
        Route::post('/invoices/{publicId}/receipt', [AdminReceiptController::class, 'fromInvoice']);

        Route::get('/receipts', [AdminReceiptController::class, 'index']);
        Route::post('/receipts', [AdminReceiptController::class, 'store']);
        Route::get('/receipts/{publicId}', [AdminReceiptController::class, 'show']);
        Route::match(['put', 'patch'], '/receipts/{publicId}', [AdminReceiptController::class, 'update']);
        Route::delete('/receipts/{publicId}', [AdminReceiptController::class, 'destroy']);
        Route::post('/receipts/{publicId}/mark-paid', [AdminReceiptController::class, 'markPaid']);
        Route::post('/receipts/{publicId}/refund', [AdminReceiptController::class, 'refund']);

        // Operator-managed content.
        Route::get('/blog-posts', [AdminBlogPostController::class, 'index']);
        Route::post('/blog-posts', [AdminBlogPostController::class, 'store']);
        Route::get('/blog-posts/{publicId}', [AdminBlogPostController::class, 'show']);
        Route::match(['put', 'patch'], '/blog-posts/{publicId}', [AdminBlogPostController::class, 'update']);
        Route::delete('/blog-posts/{publicId}', [AdminBlogPostController::class, 'destroy']);

        Route::get('/portfolio-items', [AdminPortfolioController::class, 'index']);
        Route::post('/portfolio-items', [AdminPortfolioController::class, 'store']);
        Route::get('/portfolio-items/{publicId}', [AdminPortfolioController::class, 'show']);
        Route::match(['put', 'patch'], '/portfolio-items/{publicId}', [AdminPortfolioController::class, 'update']);
        Route::delete('/portfolio-items/{publicId}', [AdminPortfolioController::class, 'destroy']);

        Route::post('/uploads/image', [AdminUploadController::class, 'image'])->middleware('throttle:uploads');

        // Operator-managed internet packages.
        Route::get('/packages', [AdminInternetPackageController::class, 'index']);
        Route::post('/packages', [AdminInternetPackageController::class, 'store']);
        Route::get('/packages/{publicId}', [AdminInternetPackageController::class, 'show']);
        Route::match(['put', 'patch'], '/packages/{publicId}', [AdminInternetPackageController::class, 'update']);
        Route::delete('/packages/{publicId}', [AdminInternetPackageController::class, 'destroy']);

        // Enquiries and package requests from the website, plus billing conversion.
        Route::get('/service-requests', [AdminServiceRequestController::class, 'index']);
        Route::get('/service-requests/{publicId}', [AdminServiceRequestController::class, 'show']);
        Route::match(['put', 'patch'], '/service-requests/{publicId}', [AdminServiceRequestController::class, 'update']);
        Route::post('/service-requests/{publicId}/account', [AdminServiceRequestController::class, 'storeAccount']);
        Route::post('/service-requests/{publicId}/invoice', [AdminServiceRequestController::class, 'storeInvoice']);
        Route::post('/service-requests/{publicId}/receipt', [AdminServiceRequestController::class, 'storeReceipt']);
    });

    // Dashboard-only endpoints.
    Route::middleware(['auth:sanctum', 'throttle:api'])->group(function (): void {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::patch('/auth/profile', [AuthController::class, 'updateProfile']);
        Route::post('/auth/password', [AuthController::class, 'changePassword'])->middleware('throttle:sensitive');
        Route::get('/auth/businesses', [AuthController::class, 'businesses']);
        Route::post('/auth/businesses', [AuthController::class, 'storeBusiness']);
        Route::post('/auth/switch', [AuthController::class, 'switchBusiness']);

        Route::middleware('throttle:sensitive')->group(function (): void {
            Route::post('/auth/two-factor/enable', [TwoFactorController::class, 'enable']);
            Route::post('/auth/two-factor/confirm', [TwoFactorController::class, 'confirm']);
            Route::post('/auth/two-factor/disable', [TwoFactorController::class, 'disable']);
            Route::post('/auth/two-factor/recovery-codes', [TwoFactorController::class, 'recoveryCodes']);
        });

        Route::get('/dashboard', [DashboardController::class, 'home']);
        Route::get('/insights', [DashboardController::class, 'insights']);
        Route::get('/balance/history', [BalanceController::class, 'history']);
        Route::get('/team', [TeamController::class, 'index']);

        Route::get('/payout-accounts', [PayoutAccountController::class, 'index']);
        Route::middleware('permission:payout-accounts.manage')->group(function (): void {
            Route::post('/payout-accounts', [PayoutAccountController::class, 'store']);
            Route::post('/payout-accounts/{id}/primary', [PayoutAccountController::class, 'makePrimary']);
            Route::delete('/payout-accounts/{id}', [PayoutAccountController::class, 'destroy']);
        });
        Route::apiResource('settlements', SettlementController::class)->only(['index', 'show']);
        Route::post('/withdrawals', [SettlementController::class, 'withdraw'])->middleware('permission:transfers.create');
        foreach ([
            'plans' => PlanController::class,
            'subscriptions' => SubscriptionController::class,
            'subscribers' => SubscriberController::class,
            'products' => ProductController::class,
            'storefronts' => StorefrontController::class,
            'subaccounts' => SubaccountController::class,
            'terminals' => TerminalController::class,
        ] as $resource => $controller) {
            Route::apiResource($resource, $controller)->only(['index', 'store'])
                ->middlewareFor('store', 'permission:commerce.manage');
        }
        Route::post('/subscriptions/{id}/cancel', [SubscriptionController::class, 'cancel'])->middleware('permission:commerce.manage');

        Route::get('/api-keys', [ApiKeyController::class, 'index'])->name('api-keys.index');
        Route::get('/webhook-endpoints', [WebhookController::class, 'endpoints']);
        Route::get('/webhook-deliveries', [WebhookController::class, 'deliveries']);
        Route::middleware('permission:developers.manage')->group(function (): void {
            Route::post('/api-keys', [ApiKeyController::class, 'store'])->name('api-keys.store');
            Route::delete('/api-keys/{id}', [ApiKeyController::class, 'destroy'])->name('api-keys.destroy');
            Route::post('/api-keys/{id}/rotate', [ApiKeyController::class, 'rotate']);
            Route::post('/webhook-endpoints', [WebhookController::class, 'storeEndpoint']);
            Route::post('/webhook-endpoints/{id}/test', [WebhookController::class, 'sendTest'])->middleware('throttle:heavy');
            Route::post('/webhook-deliveries/{id}/replay', [WebhookController::class, 'replay'])->middleware('throttle:heavy');
        });

        Route::get('/compliance', [ComplianceController::class, 'show']);
        Route::patch('/compliance', [ComplianceController::class, 'update']);
        Route::post('/compliance/submit', [ComplianceController::class, 'submit']);
        Route::post('/compliance/people', [CompliancePersonController::class, 'store']);
        Route::patch('/compliance/people/{id}', [CompliancePersonController::class, 'update'])->whereNumber('id');
        Route::delete('/compliance/people/{id}', [CompliancePersonController::class, 'destroy'])->whereNumber('id');
        Route::post('/compliance/documents', [ComplianceDocumentController::class, 'store'])->middleware('throttle:uploads');
        Route::get('/compliance/documents/{id}', [ComplianceDocumentController::class, 'show'])->whereNumber('id');
        Route::delete('/compliance/documents/{id}', [ComplianceDocumentController::class, 'destroy'])->whereNumber('id');

        Route::apiResource('reports', ReportController::class)->only(['index', 'store'])
            ->middlewareFor('store', 'throttle:heavy');
        Route::get('/reports/{id}/download', [ReportController::class, 'download']);

        Route::get('/audit-logs', [AuditLogController::class, 'index']);
        Route::get('/fx-rates', [FxController::class, 'index']);

        Route::get('/settings', [SettingsController::class, 'show']);
        Route::patch('/settings', [SettingsController::class, 'update'])->middleware('permission:settings.update');
        Route::get('/settings/preferences', [SettingsController::class, 'preferences']);
        Route::patch('/settings/preferences', [SettingsController::class, 'updatePreferences'])->middleware('permission:settings.update');
    });
});
