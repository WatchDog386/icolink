<?php

namespace App\Http\Middleware;

use App\Models\ApiKey;
use App\Support\Permissions;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * permission:<ability> on a route: the signed-in team member's role must
 * allow it (App\Support\Permissions). A secret API key acts for the whole
 * business, so it passes.
 */
class EnsurePermission
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string $ability): Response
    {
        if ($request->attributes->get('apiKey') instanceof ApiKey) {
            return $next($request);
        }

        $role = $request->user()?->role;

        abort_unless(
            Permissions::allows($role, $ability),
            403,
            'Your role doesn\'t allow this. Ask an admin on your team.',
        );

        return $next($request);
    }
}
