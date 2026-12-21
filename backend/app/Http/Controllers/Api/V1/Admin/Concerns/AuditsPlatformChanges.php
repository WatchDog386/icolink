<?php

namespace App\Http\Controllers\Api\V1\Admin\Concerns;

use App\Models\AuditLog;
use Illuminate\Http\Request;

trait AuditsPlatformChanges
{
    protected function auditPlatform(Request $request, string $action, ?string $resource = null): void
    {
        $user = $request->user();

        AuditLog::create([
            'merchant_id' => null,
            'user_id' => $user?->id,
            'actor' => $user?->email ?? 'platform-admin',
            'action' => $action,
            'resource' => $resource,
            'ip' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 255),
        ]);
    }
}
