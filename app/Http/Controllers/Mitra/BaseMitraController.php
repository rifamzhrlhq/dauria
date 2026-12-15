<?php

namespace App\Http\Controllers\Mitra;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\ManagedAccount;
use Illuminate\Http\Request;

abstract class BaseMitraController extends Controller
{
    protected function resolveMitra(Request $request): ManagedAccount
    {
        $user = $request->user();

        if ($user instanceof ManagedAccount && $user->role === UserRole::MITRA) {
            return $user;
        }

        if ($user && ! empty($user->email)) {
            $account = ManagedAccount::where('email', $user->email)
                ->where('role', UserRole::MITRA)
                ->first();

            if ($account) {
                return $account;
            }
        }

        return ManagedAccount::where('role', UserRole::MITRA)
            ->orderBy('id')
            ->firstOrFail();
    }
}
