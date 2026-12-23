<?php

namespace App\Services;

use App\Enums\AccountStatus;
use App\Enums\DeliveryMethod;
use App\Enums\PickupStatus;
use App\Enums\SubmissionStatus;
use App\Models\ManagedAccount;
use App\Models\PickupTask;
use App\Models\TextileSubmission;
use Illuminate\Support\Facades\DB;

class PickupAssignmentService
{
    public const MAX_ACTIVE_TASKS = 5;

    /** Tugaskan kurir terdekat. Return null jika tidak ada kurir yang memenuhi syarat. */
    public function assign(TextileSubmission $submission): ?PickupTask
    {
        return DB::transaction(function () use ($submission) {
            // kunci baris: dua proses tidak bisa menugaskan pengajuan yang sama
            $sub = TextileSubmission::whereKey($submission->id)->lockForUpdate()->first();

            if (
                ! $sub
                || $sub->status !== SubmissionStatus::PENDING
                || $sub->delivery_method !== DeliveryMethod::PICKUP
            ) {
                return null;
            }
            if (PickupTask::active()->where('textile_submission_id', $sub->id)->exists()) {
                return null;
            }

            $kurir = $this->pickKurir($sub);
            if (! $kurir) {
                return null;
            }

            $task = PickupTask::create([
                'textile_submission_id' => $sub->id,
                'kurir_id' => $kurir->id,
                'status' => PickupStatus::ASSIGNED,
            ]);

            $activeCount = PickupTask::active()->where('kurir_id', $kurir->id)->count();
            $newAvailability = $activeCount >= self::MAX_ACTIVE_TASKS ? 'busy' : 'available';
            $kurir->kurirProfile()->firstOrCreate([])->update(['availability' => $newAvailability]);

            $task->statusLogs()->create([
                'from_status' => null,
                'to_status' => PickupStatus::ASSIGNED->value,
                'changed_by' => null,
                'note' => 'Ditugaskan otomatis oleh sistem',
            ]);

            $sub->update(['status' => SubmissionStatus::KURIR_ASSIGNED]);

            return $task;
        });
    }

    private function pickKurir(TextileSubmission $sub): ?ManagedAccount
    {
        $weightKg = $sub->estimated_weight_grams / 1000;
        $f = fn($v) => $v === null ? null : (float) $v;

        // kurir yang pernah membatalkan pengajuan ini tidak dipilih lagi
        $excluded = PickupTask::where('textile_submission_id', $sub->id)
            ->where('status', PickupStatus::CANCELLED)
            ->pluck('kurir_id');

        $kurir = ManagedAccount::query()
            ->whereIn('role', ['kurir'])
            ->where('status', AccountStatus::ACTIVE)
            ->whereNotIn('id', $excluded)
            ->whereHas('kurirProfile', fn($q) => $q->where('availability', 'available'))
            ->with('kurirProfile')
            ->get();

        $best = $kurir->map(function ($c) use ($sub, $weightKg, $f) {
            $p = $c->kurirProfile;
            $activeTasks = PickupTask::active()->where('kurir_id', $c->id);

            $count = (clone $activeTasks)->count();
            if ($count >= self::MAX_ACTIVE_TASKS) {
                return null;
            }

            if ($p->max_capacity_kg) {
                $load = TextileSubmission::whereIn(
                    'id',
                    (clone $activeTasks)->select('textile_submission_id')
                )->sum('estimated_weight_grams') / 1000;

                if ($load + $weightKg > (float) $p->max_capacity_kg) {
                    return null;
                }
            }

            $distance = $this->distanceKm(
                $f($p->last_latitude),
                $f($p->last_longitude),
                $f($sub->pickup_latitude),
                $f($sub->pickup_longitude),
            );

            return [
                'kurir' => $c,
                'distance' => $distance ?? PHP_FLOAT_MAX,
                'active' => $count,
            ];
        })->filter()->sortBy([['distance', 'asc'], ['active', 'asc']])->first();

        return $best['kurir'] ?? null;
    }

    private function distanceKm(?float $lat1, ?float $lng1, ?float $lat2, ?float $lng2): ?float
    {
        if (in_array(null, [$lat1, $lng1, $lat2, $lng2], true)) {
            return null;
        }

        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);
        $a = sin($dLat / 2) ** 2
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLng / 2) ** 2;

        return 6371 * 2 * atan2(sqrt($a), sqrt(1 - $a));
    }
}
