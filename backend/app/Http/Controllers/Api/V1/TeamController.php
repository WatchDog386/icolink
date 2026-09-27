<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TeamController extends Controller
{
    use ResolvesMerchant;

    /**
     * Everyone who can sign into this business, oldest first so the owner
     * leads the list.
     */
    public function index(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $members = User::where('merchant_id', $merchant->id)
            ->orderBy('id')
            ->get()
            ->map(fn (User $u): array => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'two_factor_enabled' => (bool) $u->two_factor_enabled,
                'joined' => $u->created_at?->toDateString(),
                'you' => $u->id === $request->user()?->id,
            ]);

        return response()->json(['data' => $members]);
    }
}
