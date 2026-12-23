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
        // $role = $user?->role instanceof \App\Enums\UserRole
        //     ? $user->role->value
        //     : (string) $user?->role;
        $role = (string) $user?->getRawOriginal('role');

        $roleAliases = [
            'konsumen' => 'konsumen',
            'konsumen' => 'konsumen',
            'kurir' => 'kurir',
            'kurir' => 'kurir',
            'partner' => 'mitra',
            'mitra' => 'mitra',
            'warehouse_staff' => 'staf_gudang',
            'staf_gudang' => 'staf_gudang',
        ];
        $role = $roleAliases[$role] ?? $role;

        $allowed = array_map(fn($r) => $roleAliases[$r] ?? $r, $roles);

        if (! $user || ! in_array($role, $allowed, true)) {
            abort(403, 'Anda tidak memiliki akses ke halaman ini.');
        }

        return $next($request);
    }
}
