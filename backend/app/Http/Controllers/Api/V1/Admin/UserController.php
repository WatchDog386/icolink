<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Every user on the gateway, across all merchants.
 *
 * Read-only on purpose. Operator access is granted from the server with
 * `php artisan platform:admin`, never from here, so a compromised console
 * session cannot mint itself more operators.
 */
class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::query()->with('merchant:id,public_id,trading_name');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%");
            });
        }

        match ($request->query('filter')) {
            'operators' => $query->where('is_platform_admin', true),
            'no_two_factor' => $query->where('two_factor_enabled', false),
            default => null,
        };

        $users = $query->latest()->paginate(min((int) $request->query('per_page', '25'), 100));

        return response()->json([
            'data' => $users->getCollection()->map(fn (User $u): array => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'is_platform_admin' => (bool) $u->is_platform_admin,
                'two_factor_enabled' => (bool) $u->two_factor_enabled,
                'merchant' => $u->merchant ? [
                    'id' => $u->merchant->public_id,
                    'trading_name' => $u->merchant->trading_name,
                ] : null,
                'created_at' => $u->created_at,
            ]),
            'meta' => [
                'total' => $users->total(),
                'per_page' => $users->perPage(),
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
            ],
        ]);
    }
}
