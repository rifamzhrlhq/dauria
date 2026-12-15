<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();
        $role = $user?->role instanceof \App\Enums\UserRole
            ? $user->role->value
            : (string) $user?->role;

        // normalisasi alias
        $roleAliases = [
            'konsumen' => 'consumer',
            'kurir' => 'courier',
            'mitra' => 'partner',
            'staf_gudang' => 'warehouse',
        ];
        $role = $roleAliases[$role] ?? $role;

        $allowed = array_map(fn($r) => $roleAliases[$r] ?? $r, $roles);

        if (! $user || ! in_array($role, $allowed, true)) {
            abort(403, 'Anda tidak memiliki akses ke halaman ini.');
        }

        return $next($request);
    }
}
