<?php

namespace App\Http\Controllers\Kurir;

use App\Enums\PickupStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\PickupTask;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KurirDashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $profile = $user->courierProfile()->firstOrCreate([]);

        $today = today();

        $hasActiveTasks = PickupTask::forCourier($user->id)
            ->active()
            ->scheduledToday()
            ->exists();

        if ($hasActiveTasks && $profile->availability !== 'busy') {
            $profile->update(['availability' => 'busy']);
            $profile->refresh();
        } elseif (! $hasActiveTasks && $profile->availability === 'busy') {
            // Safety net: semua tugas hari ini selesai → otomatis online
            $profile->update(['availability' => 'available']);
            $profile->refresh();
        }

        // FR-15: hanya tugas yang jadwalnya HARI INI
        $tasks = PickupTask::forCourier($user->id)
            ->active()
            ->whereHas('submission', fn ($q) => $q->whereDate('pickup_schedule', $today))
            ->with(['submission.consumer:id,name,phone'])
            ->get()
            ->sortBy(fn ($t) => $t->submission->pickup_schedule
                ? Carbon::parse($t->submission->pickup_schedule)->timestamp
                : PHP_INT_MAX)
            ->values();

        $groups = collect($this->buildSessionGroups($tasks, $today));

        return Inertia::render('Kurir/Dashboard', [
            'courier' => [
                'name' => $user->name,
                'availability' => $profile->availability,
            ],
            'stats' => [
                'assigned' => $tasks->count(),
                'completed' => PickupTask::forCourier($user->id)
                    ->whereDate('completed_at', today())->count(),
                'cancelled' => PickupTask::forCourier($user->id)
                    ->whereDate('cancelled_at', today())->count(),
            ],
            'groups' => $groups,
            'hasActiveTasks' => $hasActiveTasks,
        ]);
    }

    /**
     * Bangun dua sesi (pagi & siang) untuk tanggal tertentu.
     * Sesi yang kosong tetap dikembalikan dengan tasks = [].
     */
    public static function buildSessionGroups($tasks, Carbon $date): array
    {
        $sessionDefs = [
            'pagi' => ['label' => 'Sesi Pagi · 09.00 - 12.00 WIB', 'start' => 9, 'end' => 12],
            'siang' => ['label' => 'Sesi Siang · 13.00 - 16.00 WIB', 'start' => 13, 'end' => 16],
        ];

        $bySession = $tasks->groupBy(function ($t) {
            $s = $t->submission->pickup_schedule;
            if (! $s) return 'none';
            return Carbon::parse($s)->hour < 12 ? 'pagi' : 'siang';
        });

        $dateLabel = $date->copy()->locale('id')->translatedFormat('l, d F Y');
        $now = now();

        $groups = [];

        foreach ($sessionDefs as $key => $def) {
            $items = $bySession->get($key, collect())->sortBy(
                fn ($t) => $t->submission->pickup_schedule
                    ? Carbon::parse($t->submission->pickup_schedule)->timestamp
                    : PHP_INT_MAX
            )->values();

            $sessionStart = $date->copy()->setTime($def['start'], 0);
            $sessionEnd = $date->copy()->setTime($def['end'], 0);

            // Sesi dianggap "masih bisa bertambah" bila sekarang berada
            // di antara 1 jam sebelum mulai dan akhir sesi.
            $canStillGrow = $now->between(
                $sessionStart->copy()->subHour(),
                $sessionEnd
            );

            $groups[] = [
                'key' => $date->format('Y-m-d') . '-' . $key,
                'session' => $key,
                'dateLabel' => $dateLabel,
                'timeLabel' => $def['label'],
                'canStillGrow' => $canStillGrow,
                'count' => $items->count(),
                'totalKg' => round(
                    $items->sum(fn ($t) => $t->submission->estimated_weight_grams) / 1000,
                    1
                ),
                'tasks' => $items->map(fn ($t) => [
                    'id' => $t->id,
                    'code' => $t->submission->submission_code,
                    'status' => $t->status->value,
                    'statusLabel' => $t->status->label(),
                    'consumerName' => $t->submission->consumer?->name,
                    'address' => $t->submission->pickup_address,
                    'weightKg' => round($t->submission->estimated_weight_grams / 1000, 1),
                ])->values(),
            ];
        }

        return $groups;
    }

    public function toggleAvailability(Request $request): RedirectResponse
    {
        $user = $request->user();
        $profile = $user->courierProfile()->firstOrCreate([]);

        $hasActiveTasks = PickupTask::forCourier($user->id)
            ->active()
            ->scheduledToday()
            ->exists();

        if ($hasActiveTasks) {
            $profile->update(['availability' => 'busy']);
            return back()->with('error', 'Status tidak dapat diubah saat ada tugas aktif. Status otomatis Sibuk.');
        }

        return back();
    }

    public function updateLocation(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
        ]);

        $request->user()->courierProfile()->firstOrCreate([])->update([
            'last_latitude' => $data['latitude'],
            'last_longitude' => $data['longitude'],
            'last_location_at' => now(),
        ]);

        return back();
    }
}