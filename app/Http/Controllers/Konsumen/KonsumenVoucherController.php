<?php

namespace App\Http\Controllers\Konsumen;

use App\Models\Voucher;
use App\Models\VoucherRedemption;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;
use LogicException;

class KonsumenVoucherController extends BaseKonsumenController
{
    public function index(Request $request)
    {
        $consumer = $this->resolveConsumer($request);
        $today = now()->toDateString();

        $vouchers = Voucher::where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('valid_from')->orWhereDate('valid_from', '<=', now());
            })
            ->where(function ($q) {
                $q->whereNull('valid_until')->orWhereDate('valid_until', '>=', now());
            })
            ->orderBy('points_required', 'asc')
            ->get()
            ->map(function ($voucher) {
                $quota = (int) ($voucher->stock_quota ?? $voucher->quota ?? 0);

                return [
                    'id' => $voucher->id,
                    'title' => $voucher->title ?? $voucher->name,
                    'description' => $voucher->description,
                    'partner_name' => $voucher->partner_name ?? $voucher->partner?->name ?? 'MITRA DAURIA',
                    'points_required' => (int) $voucher->points_required,
                    'stock_quota' => $quota,
                    'quota' => $quota,
                ];
            });

        $myVouchers = VoucherRedemption::with('voucher')->where('consumer_id', $consumer->id)->latest()->get();
        $ownerColumn = $this->getRedemptionOwnerColumn();

        $myVouchers = $ownerColumn
            ? VoucherRedemption::with('voucher')
                ->where($ownerColumn, $consumer->id)
                ->latest()
                ->get()
            : collect();

        return Inertia::render('Konsumen/Vouchers/Index', [
            'vouchers' => $vouchers,
            'availableVouchers' => $vouchers,
            'myVouchers' => $myVouchers,
            'redemptions' => $myVouchers,
            'userPoints' => (int) ($consumer->points_balance ?? 0),
        ]);
    }

    public function redeem(Request $request, Voucher $voucher): RedirectResponse
    {
        $consumer = $this->resolveConsumer($request);

        try {
            $redemption = VoucherRedemption::redeemVoucher($consumer->id, $voucher->id);
        } catch (LogicException $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }

        return redirect()->back()->with(
            'success',
            "Voucher berhasil ditukarkan! Kode voucher Anda: {$redemption->redemption_code}"
        );
    }

    private function getRedemptionOwnerColumn(): string
    {
        foreach (['consumer_id', 'managed_account_id', 'user_id'] as $column) {
            if (Schema::hasColumn('voucher_redemptions', $column)) {
                return $column;
            }
        }

        return 'consumer_id';
    }
}