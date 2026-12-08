<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\ManagedAccount;
use Illuminate\Support\Facades\Auth;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        $consumer = ($user instanceof ManagedAccount && $user->role === 'konsumen')
            ? $user
            : ManagedAccount::where('role', 'konsumen')->orderBy('id')->first();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
            ],
            'consumer' => $consumer ? [
                'id' => $consumer->id,
                'name' => $consumer->name,
                'email' => $consumer->email,
                'points_balance' => (int) ($consumer->points_balance ?? 0),
            ] : null,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
