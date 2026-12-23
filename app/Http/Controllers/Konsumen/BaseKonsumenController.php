<?php

namespace App\Http\Controllers\Konsumen;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\ManagedAccount;
use Illuminate\Http\Request;

abstract class BaseKonsumenController extends Controller
{
    protected function resolveKonsumen(Request $request): ManagedAccount
    {
        $user = $request->user();

        if (! $user) {
            abort(403, 'Silakan login terlebih dahulu.');
        }

        $konsumen = ManagedAccount::where('id', $user->id)
            ->whereIn('role', [
                UserRole::KONSUMEN->value,
            ])
            ->first();

        if (! $konsumen) {
            abort(403, 'Akun Anda tidak memiliki akses sebagai konsumen.');
        }

        return $konsumen;
    }
}
