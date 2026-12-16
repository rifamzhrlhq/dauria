<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use App\Http\Middleware\EnsureRole;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->redirectUsersTo(function (Request $request) {
            $user = $request->user();
            $role = $user?->role instanceof \App\Enums\UserRole
                ? $user->role->value
                : (string) $user?->role;

            if ($role === \App\Enums\UserRole::ADMIN->value) {
                return route('admin.dashboard');
            }
            if (
                in_array($role, [
                    \App\Enums\UserRole::KONSUMEN->value,
                    \App\Enums\UserRole::CONSUMER->value,
                ], true)
            ) {
                return route('konsumen.dashboard');
            }
            return route('login');
        });

        $middleware->alias([
            'role' => EnsureRole::class,
        ]);

        $middleware->web(append: [
            \App\Http\Middleware\EnsureAccountIsActive::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn(Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
