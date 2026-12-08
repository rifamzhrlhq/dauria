<?php

namespace App\Http\Controllers\Konsumen;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\ManagedAccount;
use Illuminate\Http\Request;

abstract class BaseKonsumenController extends Controller
{
    protected function resolveConsumer(Request $request): ManagedAccount
    {
        $user = $request->user();

        if ($user instanceof ManagedAccount && $user->role === UserRole::KONSUMEN) {
            return $user;
        }

        if ($user && ! empty($user->email)) {
            $account = ManagedAccount::where('email', $user->email)
                ->where('role', UserRole::KONSUMEN)
                ->first();

            if ($account) {
                return $account;
            }
        }

        return ManagedAccount::where('role', UserRole::KONSUMEN)
            ->orderBy('id')
            ->firstOrFail();
    }
}