<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Auth\Middleware\Authenticate;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateAny
{
    /**
     * Accept either a Sanctum dashboard token (or acting user) or a
     * pk_/sk_ merchant API key on shared routes.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();

        if ($token && (str_starts_with($token, 'pk_') || str_starts_with($token, 'sk_'))) {
            return app(AuthenticateApiKey::class)->handle($request, $next);
        }

        return app(Authenticate::class)->handle($request, $next, 'sanctum');
    }
}
