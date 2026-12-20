<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use App\Models\PickupTask;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
            ],
            'courierHasActiveTasks' => fn () => $request->user()
                && $request->user()->role === \App\Enums\UserRole::COURIER
                ? \App\Models\PickupTask::forCourier($request->user()->id)
                    ->active()->scheduledToday()->exists()
                : false,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}