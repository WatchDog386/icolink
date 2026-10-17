<?php

use App\Http\Middleware\AuthenticateAny;
use App\Http\Middleware\AuthenticateApiKey;
use App\Http\Middleware\EnsurePermission;
use App\Http\Middleware\EnsurePlatformAdmin;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Hosted behind a TLS-terminating proxy (Render), which is the only
        // thing that can reach the app, so trust its forwarded scheme and
        // client IP: requests read as https and rate limits see the caller.
        $middleware->trustProxies(at: '*');

        $middleware->alias([
            'api.key' => AuthenticateApiKey::class,
            'auth.any' => AuthenticateAny::class,
            'platform.admin' => EnsurePlatformAdmin::class,
            'permission' => EnsurePermission::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
