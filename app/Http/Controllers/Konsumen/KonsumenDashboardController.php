<?php

namespace App\Http\Controllers\Konsumen;

use App\Enums\SubmissionStatus;
use App\Models\TextileSubmission;
use App\Models\VoucherRedemption;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KonsumenDashboardController extends BaseKonsumenController
{
    public function index(Request $request): Response
    {
        $konsumen = $this->resolveKonsumen($request);

        $totalWeightGrams = TextileSubmission::forKonsumen($konsumen->id)
            ->where('status', SubmissionStatus::VERIFIED)
            ->sum('actual_weight_grams');

        $stats = [
            'points_balance' => $konsumen->points_balance,
            'total_submissions' => TextileSubmission::forKonsumen($konsumen->id)->count(),
            'verified_weight_kg' => round($totalWeightGrams / 1000, 2),
            'active_vouchers' => VoucherRedemption::forKonsumen($konsumen->id)
                ->where('status', 'active')
                ->count(),
        ];

        $activeSubmissions = TextileSubmission::with(['category', 'sortingHub:id,name,city'])
            ->forKonsumen($konsumen->id)
            ->activeTracking()
            ->latest()
            ->get();

        $recentSubmissions = TextileSubmission::with(['category', 'sortingHub:id,name,city'])
            ->forKonsumen($konsumen->id)
            ->latest()
            ->limit(5)
            ->get();

        return Inertia::render('Konsumen/Dashboard', [
            'konsumen' => $konsumen->only(['id', 'account_code', 'name', 'email', 'points_balance']),
            'stats' => $stats,
            'activeSubmissions' => $activeSubmissions,
            'recentSubmissions' => $recentSubmissions,
        ]);
    }
}