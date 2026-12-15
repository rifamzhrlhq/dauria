// Tambahkan method berikut di dalam app/Http/Controllers/AccountSettingController.php
public function editPartner()
{
    $account = \App\Models\ManagedAccount::where('role', \App\Enums\UserRole::MITRA)
        ->orderBy('id')
        ->firstOrFail();

    return Inertia::render('Mitra/Account/Edit', [
        'account' => $account,
    ]);
}

public function updatePartner(Request $request)
{
    $account = \App\Models\ManagedAccount::where('role', \App\Enums\UserRole::MITRA)
        ->orderBy('id')
        ->firstOrFail();

    $this->saveAccountProfile($request, $account);

    if (\Illuminate\Support\Facades\Schema::hasColumn($account->getTable(), 'address') && $request->filled('address')) {
        $account->address = $request->input('address');
        $account->save();
    }

    return back()->with('success', 'Profil & informasi instansi Mitra berhasil diperbarui.');
}
