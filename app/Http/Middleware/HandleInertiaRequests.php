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
        $activeUser = $request->user();

        if (!$activeUser && class_exists(\App\Models\ManagedAccount::class)) {
            $activeUser = \App\Models\ManagedAccount::whereIn('role', ['consumer', 'konsumen'])
                ->orderBy('id')
                ->first();
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $activeUser,
            ],
            'consumer' => $activeUser,
        ];
    }
}
