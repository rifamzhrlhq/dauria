<?php

namespace App\Providers;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Models\ManagedAccount;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);
        Model::shouldBeStrict(! app()->isProduction());
        Carbon::setLocale('id');
        Gate::define('access-admin', function ($user) {
            return $user instanceof ManagedAccount
                && $user->role === UserRole::ADMIN
                && $user->status === AccountStatus::ACTIVE;
        });
    }
}
