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

        if (! $user) {
            abort(403, 'Silakan login terlebih dahulu.');
        }

        $consumer = ManagedAccount::where('id', $user->id)
            ->whereIn('role', [
                UserRole::CONSUMER->value,
                UserRole::KONSUMEN->value,
            ])
            ->first();

        if (! $consumer) {
            abort(403, 'Akun Anda tidak memiliki akses sebagai konsumen.');
        }

        return $consumer;
    }
}
