<?php

namespace App\Http\Controllers\Api\V1\Concerns;

use App\Models\ApiKey;
use App\Models\AuditLog;
use App\Models\Merchant;
use Illuminate\Http\Request;

trait ResolvesMerchant
{
    protected function merchant(Request $request): Merchant
    {
        $fromKey = $request->attributes->get('merchant');

        if ($fromKey instanceof Merchant) {
            return $fromKey;
        }

        $merchant = $request->user()?->merchant;
        abort_unless($merchant instanceof Merchant, 403, 'No merchant workspace.');

        return $merchant;
    }

    /**
     * Whether this request works with live money or test money.
     *
     * An API key carries its own mode (sk_live_ / sk_test_). The dashboard
     * sends the mode its switch is on in the X-Icolink-Mode header, and is
     * live unless it says test. A business that isn't approved only ever
     * sees test mode in the dashboard.
     */
    protected function livemode(Request $request): bool
    {
        $key = $request->attributes->get('apiKey');
        if ($key instanceof ApiKey) {
            return $key->env === 'live';
        }

        return $this->merchant($request)->status === 'active'
            && strtolower((string) $request->header('X-Icolink-Mode')) !== 'test';
    }

    /**
     * Refuse to move live money for a business that isn't approved (or has
     * been suspended). Test mode is always open.
     */
    protected function ensureLiveMoneyAllowed(Request $request): void
    {
        if (! $this->livemode($request)) {
            return;
        }

        abort_unless(
            $this->merchant($request)->status === 'active',
            403,
            'Your business must be approved before it can move live money. Use your test keys until then.',
        );
    }

    protected function audit(Request $request, string $action, ?string $resource = null): void
    {
        $user = $request->user();

        AuditLog::create([
            'merchant_id' => $user?->merchant_id ?? $request->attributes->get('merchant')?->id,
            'user_id' => $user?->id,
            'actor' => $user?->email ?? 'api-key',
            'action' => $action,
            'resource' => $resource,
            'ip' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 255),
        ]);
    }
}
