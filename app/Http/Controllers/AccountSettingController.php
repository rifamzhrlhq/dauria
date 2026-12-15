<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\ManagedAccount;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AccountSettingController extends Controller
{
    private function resolveActiveAccount(string $type)
    {
        if (Auth::check()) {
            return Auth::user();
        }

        $modelClass = class_exists(ManagedAccount::class)
            ? ManagedAccount::class
            : User::class;

        if ($type === 'admin') {
            return $modelClass::whereIn('role', ['admin', 'super_admin', 'administrator'])
                ->orderBy('id')
                ->first()
                ?? $modelClass::where('email', 'like', '%admin%')->first()
                ?? $modelClass::firstOrFail();
        }

        if ($type === 'partner') {
            return $modelClass::where('role', UserRole::MITRA)
                ->orderBy('id')
                ->firstOrFail();
        }

        return $modelClass::whereIn('role', ['consumer', 'konsumen', 'user'])
            ->orderBy('id')
            ->first()
            ?? $modelClass::firstOrFail();
    }

    private function getPlatformSettings(): array
    {
        $defaults = [
            'min_pickup_weight_grams' => (int) Cache::get('dauria.min_pickup_weight_grams', 3000),
            'point_multiplier' => (float) Cache::get('dauria.point_multiplier', 1),
            'support_whatsapp' => (string) Cache::get('dauria.support_whatsapp', '0812-0000-0000'),
        ];

        if (Schema::hasTable('system_settings')) {
            $rows = DB::table('system_settings')->pluck('value', 'key');
            if ($rows->has('min_pickup_weight_grams')) {
                $defaults['min_pickup_weight_grams'] = (int) $rows['min_pickup_weight_grams'];
            }
            if ($rows->has('point_multiplier')) {
                $defaults['point_multiplier'] = (float) $rows['point_multiplier'];
            }
            if ($rows->has('support_whatsapp')) {
                $defaults['support_whatsapp'] = (string) $rows['support_whatsapp'];
            }
        }

        return $defaults;
    }

    public function editConsumer()
    {
        return Inertia::render('Konsumen/Account/Edit', [
            'account' => $this->resolveActiveAccount('consumer'),
        ]);
    }

    public function updateConsumer(Request $request)
    {
        $account = $this->resolveActiveAccount('consumer');
        $this->saveAccountProfile($request, $account);

        return back()->with('success', 'Setelan akun berhasil diperbarui.');
    }

    public function editPartner()
    {
        return Inertia::render('Mitra/Account/Edit', [
            'account' => $this->resolveActiveAccount('partner'),
        ]);
    }

    public function updatePartner(Request $request)
    {
        $account = $this->resolveActiveAccount('partner');
        $this->saveAccountProfile($request, $account);

        if (Schema::hasColumn($account->getTable(), 'address') && $request->has('address')) {
            $account->address = $request->input('address');
            $account->save();
        }

        return back()->with('success', 'Profil & informasi instansi Mitra berhasil diperbarui.');
    }

    public function editAdmin()
    {
        return Inertia::render('Admin/Account/Edit', [
            'account' => $this->resolveActiveAccount('admin'),
            'platformSettings' => $this->getPlatformSettings(),
        ]);
    }

    public function updateAdmin(Request $request)
    {
        $account = $this->resolveActiveAccount('admin');
        $this->saveAccountProfile($request, $account);

        $settingsValidated = $request->validate([
            'min_pickup_weight_grams' => ['required', 'integer', 'min:500', 'max:50000'],
            'point_multiplier' => ['required', 'numeric', 'min:0.5', 'max:10'],
            'support_whatsapp' => ['nullable', 'string', 'max:30'],
        ]);

        Cache::forever('dauria.min_pickup_weight_grams', (int) $settingsValidated['min_pickup_weight_grams']);
        Cache::forever('dauria.point_multiplier', (float) $settingsValidated['point_multiplier']);
        Cache::forever('dauria.support_whatsapp', $settingsValidated['support_whatsapp'] ?? '');

        if (Schema::hasTable('system_settings')) {
            foreach ($settingsValidated as $key => $val) {
                DB::table('system_settings')->updateOrInsert(
                    ['key' => $key],
                    ['value' => (string) $val, 'updated_at' => now()]
                );
            }
        }

        return back()->with('success', 'Profil admin & pengaturan operasional berhasil diperbarui.');
    }

    private function saveAccountProfile(Request $request, $account): void
    {
        $table = $account->getTable();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique($table, 'email')->ignore($account->id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['nullable', 'string', 'min:6', 'confirmed'],
        ]);

        $account->name = $validated['name'];
        $account->email = $validated['email'];

        if (Schema::hasColumn($table, 'phone')) {
            $account->phone = $validated['phone'] ?? $account->phone;
        }
        if (!empty($validated['password'])) {
            $account->password = Hash::make($validated['password']);
        }

        $account->save();
    }
}
