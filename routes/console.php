<?php

use App\Enums\AccountStatus;
use App\Models\AccountOtp;
use App\Models\ManagedAccount;
use Illuminate\Support\Facades\Schedule;

Schedule::call(function () {
    ManagedAccount::where('status', AccountStatus::PENDING)
        ->where('updated_at', '<', now()->subDay())
        ->forceDelete();

    AccountOtp::where('expires_at', '<', now()->subDay())->delete();
    
    Schedule::command('pickup:assign-pending')->everyMinute();
})->daily();
