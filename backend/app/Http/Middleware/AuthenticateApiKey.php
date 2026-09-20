<?php

namespace App\Http\Middleware;

use App\Models\ApiKey;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateApiKey
{
    /**
     * Authenticate server-to-server calls via pk_/sk_ Bearer keys.
     * Resolves the merchant onto the request for tenant scoping.
     *
     * Non pk_/sk_ Bearers fall through to Sanctum so dashboard
     * tokens keep working on shared routes.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();

        if (! $token || (! str_starts_with($token, 'pk_') && ! str_starts_with($token, 'sk_'))) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $prefix = substr($token, 0, 12).'…';
        $candidates = ApiKey::where('prefix', $prefix)->where('status', 'active')->get();

        $key = $candidates->first(fn (ApiKey $k): bool => Hash::check($token, $k->key_hash));

        if (! $key) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $key->update(['last_used_at' => now()]);
        $request->attributes->set('apiKey', $key);
        $request->attributes->set('merchant', $key->merchant);

        return $next($request);
    }
}
