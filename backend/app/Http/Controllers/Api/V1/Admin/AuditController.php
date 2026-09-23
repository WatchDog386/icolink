<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * The platform-wide audit trail.
 *
 * `platform.*` actions are what operators did; everything else is merchant
 * activity. Both are here, because investigating an incident usually means
 * reading them together.
 */
class AuditController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = AuditLog::query()->with('merchant:id,public_id,trading_name');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->where('actor', 'like', "%{$search}%")
                    ->orWhere('action', 'like', "%{$search}%")
                    ->orWhere('resource', 'like', "%{$search}%");
            });
        }

        if ($request->boolean('operators_only')) {
            $query->where('action', 'like', 'platform.%');
        }

        $logs = $query->latest()->paginate(min((int) $request->query('per_page', '40'), 100));

        return response()->json([
            'data' => $logs->getCollection()->map(fn (AuditLog $l): array => [
                'id' => $l->id,
                'actor' => $l->actor,
                'action' => $l->action,
                'resource' => $l->resource,
                'ip' => $l->ip,
                'is_operator_action' => str_starts_with((string) $l->action, 'platform.'),
                'merchant' => $l->merchant ? [
                    'id' => $l->merchant->public_id,
                    'trading_name' => $l->merchant->trading_name,
                ] : null,
                'created_at' => $l->created_at,
            ]),
            'meta' => [
                'total' => $logs->total(),
                'per_page' => $logs->perPage(),
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
            ],
        ]);
    }
}
