<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AccountStatus;
use App\Enums\BugStatus;
use App\Http\Controllers\Controller;
use App\Models\BugReport;
use App\Models\CirculationAnalyticsLog;
use App\Models\ManagedAccount;
use App\Models\Voucher;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AdminDashboardController extends Controller
{
    public function index()
    {
        $totalCollectedKg = round(CirculationAnalyticsLog::sum('collected_weight_grams') / 1000, 1);
        $totalSortedKg = round(CirculationAnalyticsLog::sum('sorted_weight_grams') / 1000, 1);
        $totalDistributedKg = round(CirculationAnalyticsLog::sum('distributed_weight_grams') / 1000, 1);

        // Hitung seluruh akun pengguna aktif selain admin (konsumen, kurir, staf hub, mitra)
        $activeAccounts = ManagedAccount::whereRaw('LOWER(role) != ?', ['admin'])
            ->where('status', AccountStatus::ACTIVE)
            ->count();

        $stats = [
            'total_weight_kg' => $totalDistributedKg > 0 ? $totalDistributedKg : $totalCollectedKg,
            'total_collected_kg' => $totalCollectedKg,
            'total_sorted_kg' => $totalSortedKg,
            'total_distributed_kg' => $totalDistributedKg,
            'active_accounts' => $activeAccounts,
            'active_consumers' => ManagedAccount::whereRaw('LOWER(role) IN (?, ?)', ['konsumen', 'consumer'])
                ->where('status', AccountStatus::ACTIVE)
                ->count(),
            'active_partners' => ManagedAccount::whereRaw('LOWER(role) IN (?, ?)', ['mitra', 'partner'])
                ->where('status', AccountStatus::ACTIVE)
                ->count(),
            'open_bugs' => BugReport::whereIn('status', [BugStatus::OPEN, BugStatus::IN_PROGRESS])->count(),
            'active_vouchers' => Voucher::where('is_active', true)->count(),
            'total_points_issued' => (int) ManagedAccount::sum('points_balance'),
        ];

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'chartData' => CirculationAnalyticsLog::getRecentTrend(7),
            'recentBugs' => BugReport::with('reporter:id,name,role')
                ->whereIn('status', [BugStatus::OPEN, BugStatus::IN_PROGRESS])
                ->latest()
                ->limit(5)
                ->get(),
        ]);
    }
}