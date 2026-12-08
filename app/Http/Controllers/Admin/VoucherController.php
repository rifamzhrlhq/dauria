<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreVoucherRequest;
use App\Http\Requests\Admin\UpdateVoucherRequest;
use App\Models\ManagedAccount;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Models\Voucher;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class VoucherController extends Controller
{
    public function index()
    {
        $vouchers = Voucher::latest()->get();

        $partners = ManagedAccount::whereRaw('LOWER(role) = ?', ['mitra'])
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        return Inertia::render('Admin/Vouchers/Index', [
            'vouchers' => $vouchers,
            'partners' => $partners,
        ]);
    }

    public function store(StoreVoucherRequest $request): RedirectResponse
    {
        Voucher::create([
            ...$request->validated(),
            'is_active' => $request->boolean('is_active', true),
        ]);

        return redirect()->back()->with('success', 'Voucher reward baru berhasil diterbitkan.');
    }

    public function update(UpdateVoucherRequest $request, Voucher $voucher): RedirectResponse
    {
        $voucher->update($request->validated());

        return redirect()->back()->with('success', "Voucher {$voucher->code} berhasil diperbarui.");
    }

    public function destroy(Voucher $voucher)
    {
        $voucher->delete();
        
        return redirect()->back()->with('success', "Voucher {$voucher->code} berhasil dihapus.");
    }
}