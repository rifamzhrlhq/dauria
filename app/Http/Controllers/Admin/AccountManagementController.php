<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAccountRequest;
use App\Models\ManagedAccount;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccountManagementController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->only(['role', 'search']);

        $accounts = ManagedAccount::query()
            ->filter($filters)
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Accounts/Index', [
            'accounts' => $accounts,
            'filters' => [
                'role' => $filters['role'] ?? 'all',
                'search' => $filters['search'] ?? '',
            ],
            'roleOptions' => UserRole::options(),
            'creatableRoles' => array_map(
                fn(UserRole $role) => ['value' => $role->value, 'label' => $role->label()],
                UserRole::adminCreatable()
            ),
            'statusOptions' => AccountStatus::options(),
        ]);
    }

    public function store(StoreAccountRequest $request): RedirectResponse
    {
        ManagedAccount::create([
            ...$request->validated(),
            'status' => $request->validated('status') ?? AccountStatus::ACTIVE,
        ]);

        return redirect()->back()->with('success', 'Akun pengguna baru berhasil ditambahkan.');
    }

    public function toggleStatus(Request $request, ManagedAccount $account): RedirectResponse
    {
        abort_if(
            $account->id === $request->user()->id,
            403,
            'Tidak dapat mengubah status akun sendiri.'
        );

        $account->toggleStatus();

        $statusLabel = $account->status === AccountStatus::ACTIVE ? 'diaktifkan kembali' : 'ditangguhkan';

        return redirect()->back()->with('success', "Akun {$account->name} berhasil {$statusLabel}.");
    }

    public function destroy(ManagedAccount $account): RedirectResponse
    {
        abort_if($account->id === auth()->id(), 403, 'Tidak dapat mengubah status akun sendiri.');

        $account->delete();

        return redirect()->back()->with('success', "Akun {$account->name} berhasil dinonaktifkan/dihapus.");
    }
}