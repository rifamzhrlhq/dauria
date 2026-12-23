<?php

namespace App\Http\Controllers\Konsumen;

use App\Enums\CancelReason;
use App\Enums\DeliveryMethod;
use App\Enums\SubmissionStatus;
use App\Services\PickupAssignmentService;
use App\Http\Requests\Konsumen\StoreTextileSubmissionRequest;
use App\Models\SortingHub;
use App\Models\SystemParameter;
use App\Models\TextileCategory;
use App\Models\TextileSubmission;
use App\Models\PickupTask;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use LogicException;

class TextileSubmissionController extends BaseKonsumenController
{
    public function index(Request $request): Response
    {
        $konsumen = $this->resolveKonsumen($request);
        $statusFilter = $request->query('status', 'all');

        $submissions = TextileSubmission::with([
                'category',
                'sortingHub:id,name,address,city',
                'pickupTasks' => fn ($q) => $q->with('courier:id,name')
                    ->orderByRaw("CASE WHEN status IN ('assigned','on_the_way','delivering') THEN 0 ELSE 1 END")
                    ->orderByDesc('id')
                    ->limit(1),
            ])
            ->forConsumer($consumer->id)
            ->filterStatus($statusFilter)
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(fn ($s) => [
                'id' => $s->id,
                'submission_code' => $s->submission_code,
                'status' => $s->status->value,
                'delivery_method' => $s->delivery_method->value,
                'estimated_weight_grams' => $s->estimated_weight_grams,
                'actual_weight_grams' => $s->actual_weight_grams,
                'points_awarded' => $s->points_awarded,
                'points_earned' => $s->points_awarded, // alias untuk kompatibilitas UI
                'pickup_address' => $s->pickup_address,
                'pickup_schedule' => $s->pickup_schedule?->toIso8601String(),
                'created_at' => $s->created_at?->toIso8601String(),
                'category' => $s->category?->only(['id', 'name']),
                'sorting_hub' => $s->sortingHub?->only(['id', 'name', 'city']),
                'current_task' => $s->pickupTasks->first() ? [
                    'id' => $s->pickupTasks->first()->id,
                    'status' => $s->pickupTasks->first()->status->value,
                    'status_label' => $s->pickupTasks->first()->status->label(),
                    'courier' => $s->pickupTasks->first()->courier ? [
                        'id' => $s->pickupTasks->first()->courier->id,
                        'name' => $s->pickupTasks->first()->courier->name,
                    ] : null,
                ] : null,
            ]);

        return Inertia::render('Konsumen/Submissions/Index', [
            'submissions' => $submissions,
            'filters' => [
                'status' => $statusFilter,
            ],
            'statusOptions' => SubmissionStatus::options(),
        ]);
    }

    public function create(Request $request): Response
    {
        $konsumen = $this->resolveKonsumen($request);

        return Inertia::render('Konsumen/Submissions/Create', [
            'konsumen' => $konsumen->only(['id', 'name', 'points_balance']),
            'categories' => TextileCategory::where('is_active', true)
                ->orderBy('name', 'asc')
                ->get(),
            'sortingHubs' => SortingHub::active()
                ->orderBy('city')
                ->orderBy('name')
                ->get(['id', 'code', 'name', 'address', 'city', 'operating_hours']),
            'deliveryMethods' => DeliveryMethod::options(),
            'minPickupWeightGrams' => (int) SystemParameter::getValue('min_pickup_weight_grams', 3000),
        ]);
    }

    public function store(StoreTextileSubmissionRequest $request): RedirectResponse
    {
        $konsumen = $this->resolveKonsumen($request);
        $validated = $request->validated();

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('submissions', 'public');
        }

        $submission = TextileSubmission::create([
            'konsumen_id' => $konsumen->id,
            'textile_category_id' => $validated['textile_category_id'],
            'sorting_hub_id' => $validated['sorting_hub_id'] ?? null,
            'delivery_method' => $validated['delivery_method'],
            'estimated_weight_grams' => $validated['estimated_weight_grams'],
            'pickup_address' => $validated['pickup_address'] ?? null,
            'pickup_latitude' => $validated['pickup_latitude'] ?? null,
            'pickup_longitude' => $validated['pickup_longitude'] ?? null,
            'pickup_schedule' => $validated['delivery_method'] === 'pickup'
                ? ($validated['pickup_schedule'] ?? null)
                : null,
            'photo_path' => $photoPath,
            'status' => SubmissionStatus::PENDING,
            'points_awarded' => 0,
            'notes' => $validated['notes'] ?? null,
        ]);
        
        // Penugasan kurir otomatis (hanya untuk metode pickup)
        if ($submission->delivery_method === DeliveryMethod::PICKUP) {
            try {
                app(PickupAssignmentService::class)->assign($submission);
            } catch (\Throwable $e) {
                report($e); // gagal menugaskan tidak boleh menggagalkan pengajuan konsumen
            }
        }

        return redirect()
            ->route('konsumen.submissions.index')
            ->with('success', "Pengajuan penyaluran {$submission->submission_code} berhasil dibuat!");
    }

    public function cancel(Request $request, TextileSubmission $submission): RedirectResponse
    {
        $this->ensureOwner($request, $submission);

        $data = $request->validate([
            'reason' => ['required', Rule::enum(CancelReason::class)],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $reason = CancelReason::from($data['reason']);

        if ($reason === CancelReason::OTHER && empty(trim($data['note'] ?? ''))) {
            throw ValidationException::withMessages([
                'note' => 'Alasan "Lainnya" wajib disertai catatan.',
            ]);
        }

        try {
            $submission->cancelByConsumer($reason, $data['note'] ?? null);
        } catch (\LogicException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Pengajuan berhasil dibatalkan.');
    }

    public function show(Request $request, TextileSubmission $submission)
    {
        $this->ensureOwner($request, $submission);

        $task = $submission->currentPickupTask();
        $task?->load([
            'courier:id,name,phone',
            'courier.courierProfile',
            'photos',
            'statusLogs.changedBy:id,name',
        ]);

        // $chatMessages = $task
        //     ? $task->communications()
        //         ->where('type', 'chat')
        //         ->with('sender:id,name')
        //         ->orderBy('id')
        //         ->get()
        //         ->map(fn ($c) => [
        //             'id' => $c->id,
        //             'senderId' => $c->sender_id,
        //             'senderName' => $c->sender?->name,
        //             'isMine' => (int) $c->sender_id === (int) $request->user()->id,
        //             'message' => $c->message,
        //             'at' => $c->created_at?->toIso8601String(),
        //         ])
        //     : collect();
        
        $chatMessages = $task ? $this->chatPayload($request, $task) : collect();

        return Inertia::render('Konsumen/Submissions/Show', [
            'submission' => $submission->load(['category', 'sortingHub']),
            'pickupTask' => $task ? [
                'id' => $task->id,
                'status' => $task->status->value,
                'statusLabel' => $task->status->label(),
                'startedAt' => $task->started_at?->toIso8601String(),
                'pickedUpAt' => $task->picked_up_at?->toIso8601String(),
                'completedAt' => $task->completed_at?->toIso8601String(),
                'cancelledAt' => $task->cancelled_at?->toIso8601String(),
                'cancelReasonLabel' => $task->cancel_reason?->label(),
                'cancelNote' => $task->cancel_note,
                'canChat' => in_array($task->status->value, ['assigned','on_the_way','delivering'], true),
            ] : null,
            'courier' => $task?->courier ? [
                'id' => $task->courier->id,
                'name' => $task->courier->name,
                'phone' => $task->courier->phone,
                'vehicleType' => $task->courier->courierProfile?->vehicle_type,
                'vehiclePlate' => $task->courier->courierProfile?->vehicle_plate,
            ] : null,
            'photos' => $task ? $task->photos->map(fn ($p) => [
                'id' => $p->id,
                'type' => $p->type,
                'url' => $p->url,
            ]) : [],
            'timeline' => $task ? $task->statusLogs->sortByDesc('created_at')->values()->map(fn ($l) => [
                'id' => $l->id,
                'label' => \App\Enums\PickupStatus::tryFrom($l->to_status)?->label() ?? $l->to_status,
                'note' => $l->note,
                'at' => $l->created_at?->toIso8601String(),
            ]) : [],
            'chatMessages' => $chatMessages,
            'consumerCancelReasons' => CancelReason::consumerOptions(),
        ]);
    }

    public function sendMessage(Request $request, TextileSubmission $submission): RedirectResponse
    {
        $this->ensureOwner($request, $submission);

        $data = $request->validate([
            'message' => ['required', 'string', 'max:1000'],
        ]);

        $task = $submission->currentPickupTask();
        if (! $task || ! in_array($task->status->value, ['assigned','on_the_way','delivering'], true)) {
            throw ValidationException::withMessages([
                'message' => 'Tidak ada kurir aktif untuk pengajuan ini.',
            ]);
        }

        $task->communications()->create([
            'sender_id' => $request->user()->id,
            'type' => 'chat',
            'message' => trim($data['message']),
        ]);

        return back();
    }
    
        /** FR-20 - polling pesan (JSON ringan) */
    public function messages(Request $request, PickupTask $task): JsonResponse
    {
        $this->ensureOwner($request, $task->submission);

        return response()->json($this->chatPayload($request, $task));
    }

    private function chatPayload(Request $request, PickupTask $task)
    {
        return $task->communications()
            ->where('type', 'chat')
            ->with('sender:id,name')
            ->orderBy('id')
            ->get()
            ->map(fn ($c) => [
                'id' => $c->id,
                'senderId' => $c->sender_id,
                'senderName' => $c->sender?->name,
                'isMine' => (int) $c->sender_id === (int) $request->user()->id,
                'message' => $c->message,
                'at' => $c->created_at?->toIso8601String(),
            ])
            ->values();
    }
    
    private function ensureOwner(Request $request, TextileSubmission $submission): void
    {
        if ((int) $submission->consumer_id !== (int) $request->user()->id) {
            abort(403);
        }
    }  
}