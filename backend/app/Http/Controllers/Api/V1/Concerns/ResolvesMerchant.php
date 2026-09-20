<?php

namespace App\Http\Controllers\Api\V1\Concerns;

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
