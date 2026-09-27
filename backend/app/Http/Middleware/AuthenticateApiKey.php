<?php

namespace App\Http\Middleware;

use App\Models\ApiKey;
use Closure;
use Illuminate\Contracts\Auth\Middleware\AuthenticatesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Symfony\Component\HttpFoundation\Response;

/**
 * Implements AuthenticatesRequests so the router's middleware priority runs it
 * before throttle:*, which counts per API key, user or merchant and so needs
 * to know who is calling.
 */
class AuthenticateApiKey implements AuthenticatesRequests
{
    /** Seconds between last_used_at writes for one key. */
    private const TOUCH_INTERVAL = 60;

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

        // A publishable key lives in web pages anyone can read, so it must
        // never list payments, refund or read customers: server calls need
        // the secret key.
        if (str_starts_with($token, 'pk_')) {
            return response()->json([
                'message' => 'Publishable keys (pk_) can\'t call the server API. Use your secret key (sk_) from your server.',
            ], 401);
        }

        $key = $this->resolve($token);

        if (! $key) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        // Once a minute is accurate enough, and spares a write per request.
        if ($key->last_used_at === null || $key->last_used_at->diffInSeconds(now(), true) >= self::TOUCH_INTERVAL) {
            $key->forceFill(['last_used_at' => now()])->saveQuietly();
        }

        $request->attributes->set('apiKey', $key);
        $request->attributes->set('merchant', $key->merchant);

        return $next($request);
    }

    /**
     * One indexed lookup by the key's SHA-256. A key issued before lookup
     * hashes existed is found by prefix and checked with bcrypt once, then
     * given its lookup hash so it takes the fast path from then on.
     */
    private function resolve(string $token): ?ApiKey
    {
        $lookup = ApiKey::lookupHash($token);

        $key = ApiKey::with('merchant')
            ->where('lookup_hash', $lookup)
            ->where('status', 'active')
            ->first();

        if ($key !== null) {
            return $key;
        }

        $legacy = ApiKey::with('merchant')
            ->where('prefix', substr($token, 0, 12).'…')
            ->whereNull('lookup_hash')
            ->where('status', 'active')
            ->get()
            ->first(fn (ApiKey $candidate): bool => Hash::check($token, $candidate->key_hash));

        $legacy?->forceFill(['lookup_hash' => $lookup])->saveQuietly();

        return $legacy;
    }
}
