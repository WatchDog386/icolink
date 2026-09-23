<?php

use App\Http\Controllers\Api\V1\Admin\AuditController as AdminAuditController;
use App\Http\Controllers\Api\V1\Admin\HealthController as AdminHealthController;
use App\Http\Controllers\Api\V1\Admin\MerchantController as AdminMerchantController;
use App\Http\Controllers\Api\V1\Admin\OverviewController as AdminOverviewController;
use App\Http\Controllers\Api\V1\Admin\PaymentController as AdminPaymentController;
use App\Http\Controllers\Api\V1\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\V1\ApiKeyController;
use App\Http\Controllers\Api\V1\AuditLogController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CallbackController;
use App\Http\Controllers\Api\V1\ComplianceController;
use App\Http\Controllers\Api\V1\CustomerController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\DisputeController;
use App\Http\Controllers\Api\V1\FxController;
use App\Http\Controllers\Api\V1\PaymentController;
use App\Http\Controllers\Api\V1\PaymentLinkController;
use App\Http\Controllers\Api\V1\PayoutController;
use App\Http\Controllers\Api\V1\PlanController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\RefundController;
use App\Http\Controllers\Api\V1\ReportController;
use App\Http\Controllers\Api\V1\SettingsController;
use App\Http\Controllers\Api\V1\SettlementController;
use App\Http\Controllers\Api\V1\StorefrontController;
use App\Http\Controllers\Api\V1\SubaccountController;
use App\Http\Controllers\Api\V1\SubscriberController;
use App\Http\Controllers\Api\V1\SubscriptionController;
use App\Http\Controllers\Api\V1\TerminalController;
use App\Http\Controllers\Api\V1\TwoFactorController;
use App\Http\Controllers\Api\V1\WebhookController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

    // Second leg of sign-in. Throttled harder than login because a 6-digit
    // code is a far smaller space than a password.
    Route::post('/auth/two-factor/challenge', [AuthController::class, 'twoFactorChallenge'])
        ->middleware('throttle:15,1');

    Route::post('/callbacks/daraja', [CallbackController::class, 'daraja']);
    Route::post('/callbacks/airtel', [CallbackController::class, 'airtel']);
    Route::post('/callbacks/card', [CallbackController::class, 'card']);

    // Shared endpoints: Sanctum dashboard token OR pk_/sk_ API key.
    Route::middleware('auth.any')->group(function (): void {
        Route::get('/payments/{id}/verify', [PaymentController::class, 'verify']);
        Route::apiResource('payments', PaymentController::class)->only(['index', 'store', 'show']);
        Route::apiResource('customers', CustomerController::class)->only(['index', 'store', 'show']);
        Route::apiResource('refunds', RefundController::class)->only(['index', 'store']);
        Route::apiResource('disputes', DisputeController::class)->only(['index', 'store']);
        Route::apiResource('payment-links', PaymentLinkController::class)->only(['index', 'store', 'show']);
    });

    // Operator console. Gated by the platform.admin middleware, which
    // answers 404 to everyone else so these routes stay unadvertised.
    Route::middleware(['auth:sanctum', 'platform.admin'])->prefix('admin')->group(function (): void {
        Route::get('/overview', [AdminOverviewController::class, 'index']);
        Route::get('/merchants', [AdminMerchantController::class, 'index']);
        Route::get('/merchants/{publicId}', [AdminMerchantController::class, 'show']);
        Route::patch('/merchants/{publicId}/status', [AdminMerchantController::class, 'updateStatus']);
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::get('/payments', [AdminPaymentController::class, 'index']);
        Route::get('/audit', [AdminAuditController::class, 'index']);
        Route::get('/health', [AdminHealthController::class, 'index']);
    });

    // Dashboard-only endpoints.
    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::patch('/auth/profile', [AuthController::class, 'updateProfile']);
        Route::post('/auth/password', [AuthController::class, 'changePassword']);

        Route::post('/auth/two-factor/enable', [TwoFactorController::class, 'enable']);
        Route::post('/auth/two-factor/confirm', [TwoFactorController::class, 'confirm']);
        Route::post('/auth/two-factor/disable', [TwoFactorController::class, 'disable']);
        Route::post('/auth/two-factor/recovery-codes', [TwoFactorController::class, 'recoveryCodes']);

        Route::get('/dashboard', [DashboardController::class, 'home']);

        Route::apiResource('payouts', PayoutController::class)->only(['index', 'store', 'show']);
        Route::apiResource('settlements', SettlementController::class)->only(['index', 'show']);
        Route::apiResource('plans', PlanController::class)->only(['index', 'store']);
        Route::apiResource('subscriptions', SubscriptionController::class)->only(['index', 'store']);
        Route::apiResource('subscribers', SubscriberController::class)->only(['index', 'store']);
        Route::apiResource('products', ProductController::class)->only(['index', 'store']);
        Route::apiResource('storefronts', StorefrontController::class)->only(['index', 'store']);
        Route::apiResource('subaccounts', SubaccountController::class)->only(['index', 'store']);
        Route::apiResource('terminals', TerminalController::class)->only(['index', 'store']);

        Route::apiResource('api-keys', ApiKeyController::class)->only(['index', 'store', 'destroy']);
        Route::post('/api-keys/{id}/rotate', [ApiKeyController::class, 'rotate']);

        Route::get('/webhook-endpoints', [WebhookController::class, 'endpoints']);
        Route::post('/webhook-endpoints', [WebhookController::class, 'storeEndpoint']);
        Route::post('/webhook-endpoints/{id}/test', [WebhookController::class, 'sendTest']);
        Route::get('/webhook-deliveries', [WebhookController::class, 'deliveries']);
        Route::post('/webhook-deliveries/{id}/replay', [WebhookController::class, 'replay']);

        Route::get('/compliance', [ComplianceController::class, 'show']);
        Route::patch('/compliance', [ComplianceController::class, 'update']);
        Route::post('/compliance/submit', [ComplianceController::class, 'submit']);

        Route::apiResource('reports', ReportController::class)->only(['index', 'store']);
        Route::get('/reports/{id}/download', [ReportController::class, 'download']);

        Route::get('/audit-logs', [AuditLogController::class, 'index']);
        Route::get('/fx-rates', [FxController::class, 'index']);

        Route::get('/settings', [SettingsController::class, 'show']);
        Route::patch('/settings', [SettingsController::class, 'update']);
    });
});
