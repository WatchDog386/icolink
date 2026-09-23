<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Gate for the operator console.
 *
 * Answers 404 rather than 403 to anyone who is not a platform admin, so the
 * existence of these endpoints is not advertised to merchant users probing
 * the API.
 */
class EnsurePlatformAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null || ! $user->isPlatformAdmin()) {
            abort(404);
        }

        return $next($request);
    }
}
