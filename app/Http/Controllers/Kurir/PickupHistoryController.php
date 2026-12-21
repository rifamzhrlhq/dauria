<?php

namespace App\Http\Controllers\Kurir;

use App\Enums\PickupStatus;
use App\Http\Controllers\Controller;
use App\Models\PickupTask;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PickupHistoryController extends Controller
{
    /** FR-22 — daftar riwayat */
    public function index(Request $request): Response
    {
        $filter = $request->string('status')->toString() ?: 'all';

        $tasks = PickupTask::forKurir($request->user()->id)
            ->history()
            ->when(in_array($filter, ['completed', 'cancelled'], true),
                fn ($q) => $q->where('status', $filter))
            ->with([
                'submission.konsumen:id,name',
                'submission.category:id,name',
            ])
            ->orderByDesc('updated_at')
            ->paginate(10)
            ->withQueryString()
            ->through(fn ($t) => [
                'id' => $t->id,
                'code' => $t->submission->submission_code,
                'status' => $t->status->value,
                'statusLabel' => $t->status->label(),
                'konsumenName' => $t->submission->konsumen?->name,
                'categoryName' => $t->submission->category?->name,
                'weightKg' => round($t->submission->estimated_weight_grams / 1000, 1),
                'address' => $t->submission->pickup_address,
                'completedAt' => $t->completed_at?->toIso8601String(),
                'cancelledAt' => $t->cancelled_at?->toIso8601String(),
                'cancelReasonLabel' => $t->cancel_reason?->label(),
                'cancelNote' => $t->cancel_note,
            ]);

        return Inertia::render('Kurir/History/Index', [
            'tasks' => $tasks,
            'filter' => $filter,
        ]);
    }

    public function show(Request $request, PickupTask $task): Response|\Illuminate\Http\RedirectResponse
    {
        if ((int) $task->courier_id !== (int) $request->user()->id) {
            abort(403);
        }

        if (! in_array($task->status, [PickupStatus::COMPLETED, PickupStatus::CANCELLED], true)) {
            return to_route('kurir.tasks.show', $task->id);
        }

        $task->load([
            'submission.konsumen:id,name,phone',
            'submission.category:id,name',
            'submission.sortingHub:id,name,address',
            'photos',
            'statusLogs.changedBy:id,name',
        ]);

        return Inertia::render('Kurir/History/Show', [
            'task' => [
                'id' => $task->id,
                'status' => $task->status->value,
                'statusLabel' => $task->status->label(),
                'completedAt' => $task->completed_at?->toIso8601String(),
                'cancelledAt' => $task->cancelled_at?->toIso8601String(),
                'cancelReasonLabel' => $task->cancel_reason?->label(),
                'cancelNote' => $task->cancel_note,
            ],
            'submission' => [
                'code' => $task->submission->submission_code,
                'pickupAddress' => $task->submission->pickup_address,
                'pickupSchedule' => $task->submission->pickup_schedule?->toIso8601String(),
                'estimatedWeightKg' => round($task->submission->estimated_weight_grams / 1000, 1),
                'notes' => $task->submission->notes,
                'categoryName' => $task->submission->category?->name,
                'sortingHubName' => $task->submission->sortingHub?->name,
            ],
            'konsumen' => [
                'name' => $task->submission->konsumen?->name,
                'phone' => $task->submission->konsumen?->phone,
            ],
            'photos' => $task->photos->map(fn ($p) => [
                'id' => $p->id,
                'type' => $p->type,
                'url' => $p->url,
            ]),
            'timeline' => $task->statusLogs->map(fn ($l) => [
                'id' => $l->id,
                'to' => $l->to_status,
                'label' => PickupStatus::tryFrom($l->to_status)?->label() ?? $l->to_status,
                'by' => $l->changedBy?->name,
                'note' => $l->note,
                'at' => $l->created_at?->toIso8601String(),
            ]),
        ]);
    }
}