<?php

namespace App\Http\Controllers\Kurir;

use App\Models\TextileSubmission;
use App\Enums\CancelReason;
use App\Enums\PickupStatus;
use App\Enums\SubmissionStatus;
use App\Http\Controllers\Controller;
use App\Models\PickupTask;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PickupTaskController extends Controller
{
    /** FR-16, FR-17 */
    public function show(Request $request, PickupTask $task): Response
    {
        $this->ensureOwner($request, $task);

        $courier = $request->user();
        $profile = $courier->courierProfile()->firstOrCreate([]);

        $task->load([
            'submission.consumer:id,name,phone',
            'submission.category:id,name,points_per_gram',
            'submission.sortingHub:id,name,address,latitude,longitude',
            'photos',
            'statusLogs.changedBy:id,name',
        ]);

        $route = $this->computeRoute($task);
        $next = $task->status->next();

        $requiresPhoto = null;
        if ($next === PickupStatus::DELIVERING && ! $task->hasPhoto('pickup')) {
            $requiresPhoto = 'pickup';
        } elseif ($next === PickupStatus::COMPLETED && ! $task->hasPhoto('handover')) {
            $requiresPhoto = 'handover';
        }

        // === Map data: semua tugas aktif dalam sesi ini ===
        $activeTasks = PickupTask::forCourier($courier->id)
            ->active()
            ->whereHas('submission', fn ($q) => $q->whereDate('pickup_schedule', today()))
            ->with([
                'submission:id,submission_code,consumer_id,pickup_address,pickup_latitude,pickup_longitude,pickup_schedule,estimated_weight_grams,sorting_hub_id',
                'submission.consumer:id,name',
            ])
            ->orderBy('id')
            ->get();

        // Hub tujuan: dari submission; fallback ke hub aktif pertama
        $hub = $task->submission->sortingHub
            ?? \App\Models\SortingHub::where('is_active', true)->first();

        $waypoints = $activeTasks->map(function ($t, $index) use ($task) {
            $sub = $t->submission;
            if (! $sub->pickup_latitude || ! $sub->pickup_longitude) return null;

            return [
                'type' => 'pickup',
                'taskId' => $t->id,
                'submissionCode' => $sub->submission_code,
                'lat' => (float) $sub->pickup_latitude,
                'lng' => (float) $sub->pickup_longitude,
                'address' => $sub->pickup_address,
                'consumerName' => $sub->consumer?->name,
                'status' => $t->status->value,
                'statusLabel' => $t->status->label(),
                'weightKg' => round($sub->estimated_weight_grams / 1000, 1),
                'isCurrent' => $t->id === $task->id,
                'order' => $index + 1,
            ];
        })->filter()->values();

        $map = [
            'courier' => [
                'lat' => $profile->last_latitude !== null ? (float) $profile->last_latitude : null,
                'lng' => $profile->last_longitude !== null ? (float) $profile->last_longitude : null,
                'hasLocation' => $profile->last_latitude !== null,
            ],
            'waypoints' => $waypoints,
            'destination' => $hub ? [
                'type' => 'hub',
                'name' => $hub->name,
                'address' => $hub->address,
                'lat' => $hub->latitude !== null ? (float) $hub->latitude : null,
                'lng' => $hub->longitude !== null ? (float) $hub->longitude : null,
            ] : null,
        ];

        // === Navigasi antar tugas (looping) ===
        $taskIds = $activeTasks->pluck('id')->all();
        $currentIndex = array_search($task->id, $taskIds);
        $total = count($taskIds);

        if ($currentIndex === false || $total <= 1) {
            $navigation = [
                'currentPosition' => $currentIndex !== false ? $currentIndex + 1 : 0,
                'total' => $total,
                'nextTaskId' => null,
                'prevTaskId' => null,
            ];
        } else {
            $nextIndex = ($currentIndex + 1) % $total;
            $prevIndex = ($currentIndex - 1 + $total) % $total;
            $navigation = [
                'currentPosition' => $currentIndex + 1,
                'total' => $total,
                'nextTaskId' => $taskIds[$nextIndex],
                'prevTaskId' => $taskIds[$prevIndex],
            ];
        }

        $navigation = [
            'currentPosition' => $currentIndex !== false ? $currentIndex + 1 : 1,
            'total' => $total,
            'nextTaskId' => $total > 1 ? $taskIds[$nextIndex] : null,
            'prevTaskId' => $total > 1 ? $taskIds[$prevIndex] : null,
        ];

        // === Timeline: terbaru dulu ===
        $timeline = $task->statusLogs
            ->sortByDesc('created_at')
            ->values()
            ->map(fn ($l) => [
                'id' => $l->id,
                'to' => $l->to_status,
                'label' => PickupStatus::tryFrom($l->to_status)?->label() ?? $l->to_status,
                'by' => $l->changedBy?->name,
                'note' => $l->note,
                'at' => $l->created_at?->toIso8601String(),
            ]);

        $chatMessages = $task->communications()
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
            ]);

        $pickupScheduleLabel = $task->submission->pickup_schedule
            ? $this->formatPickupSchedule($task->submission->pickup_schedule)
            : null;

        return Inertia::render('Kurir/Tasks/Show', [
            'task' => [
                'id' => $task->id,
                'status' => $task->status->value,
                'statusLabel' => $task->status->label(),
                'nextStatus' => $next?->value,
                'nextLabel' => $next?->label(),
                'requiresPhoto' => $requiresPhoto,
                'canCancel' => $task->status->isCancellable(),
                'cancelReasonLabel' => $task->cancel_reason?->label(),
                'cancelNote' => $task->cancel_note,
            ],
            'submission' => [
                'code' => $task->submission->submission_code,
                'pickupAddress' => $task->submission->pickup_address,
                'pickupScheduleLabel' => $pickupScheduleLabel,
                'estimatedWeightKg' => round($task->submission->estimated_weight_grams / 1000, 1),
                'notes' => $task->submission->notes,
                'categoryName' => $task->submission->category?->name,
                'sortingHubName' => $task->submission->sortingHub?->name,
            ],
            'consumer' => [
                'name' => $task->submission->consumer?->name,
                'phone' => $task->submission->consumer?->phone,
            ],
            'photos' => $task->photos->map(fn ($p) => [
                'id' => $p->id,
                'type' => $p->type,
                'url' => $p->url,
            ]),
            'timeline' => $timeline,
            'route' => $route,
            'chatMessages' => $chatMessages,
            'cancelReasons' => CancelReason::options(),
            'map' => $map,
            'navigation' => $navigation,
        ]);
    }

    private function formatPickupSchedule(\Carbon\Carbon $at): string
    {
        $date = $at->copy()->locale('id')->translatedFormat('l, d F Y');
        $session = $at->hour < 12
            ? 'Sesi Pagi (09.00 - 12.00 WIB)'
            : 'Sesi Siang (13.00 - 16.00 WIB)';
        return "{$date} · {$session}";
    }

    /** FR-18 */
    public function advance(Request $request, PickupTask $task): RedirectResponse
    {
        $this->ensureOwner($request, $task);

        $task->advance($request->user());
        $task->refresh();

        if ($task->status === \App\Enums\PickupStatus::COMPLETED) {
        // Cari tugas aktif lain untuk kurir ini hari ini
        $nextTask = \App\Models\PickupTask::forCourier($request->user()->id)
            ->active()
            ->scheduledToday()
            ->whereKeyNot($task->id)
            ->orderBy('id')
            ->first();

        if ($nextTask) {
            return redirect()->route('kurir.tasks.show', $nextTask->id)
                ->with('success', 'Tugas selesai! Lanjut ke tugas berikutnya.');
        }

        return redirect()->route('kurir.dashboard')
            ->with('success', 'Selamat! Semua tugas hari ini selesai. Terima kasih atas kerja keras Anda!');
    }

    return back()->with('success', 'Status tugas berhasil diperbarui.');
}

    /** FR-19 */
    public function uploadPhoto(Request $request, PickupTask $task): RedirectResponse
    {
        \Log::info('UPLOAD PHOTO DEBUG', [
            'hasFile' => $request->hasFile('photo'),
            'file' => $request->file('photo') ? [
                'name' => $request->file('photo')->getClientOriginalName(),
                'size' => $request->file('photo')->getSize(),
                'error' => $request->file('photo')->getError(),
                'valid' => $request->file('photo')->isValid(),
            ] : null,
            'allFiles' => array_keys($request->allFiles()),
            'contentType' => $request->header('Content-Type'),
            'phpUploadError' => $_FILES['photo']['error'] ?? 'not-set',
            'phpUploadSize' => $_FILES['photo']['size'] ?? 'not-set',
        ]);   
    
        $this->ensureOwner($request, $task);

        $data = $request->validate([
            'type' => ['required', Rule::in(['pickup', 'handover'])],
            'photo' => ['required', 'image', 'max:5120'], // 5 MB
        ]);

        if (! $task->status->isActive()) {
            throw ValidationException::withMessages([
                'photo' => 'Tugas sudah tidak aktif.',
            ]);
        }

        if ($data['type'] === 'handover' && $task->status !== PickupStatus::DELIVERING) {
            throw ValidationException::withMessages([
                'photo' => 'Foto serah terima hanya bisa diunggah saat status Sedang Diantar.',
            ]);
        }
        
        if (! $request->hasFile('photo')) {
            throw ValidationException::withMessages([
                'photo' => 'File foto tidak ditemukan dalam permintaan.',
            ]);
        }

        $file = $request->file('photo');
        if (! $file || ! $file->isValid()) {
            throw ValidationException::withMessages([
                'photo' => 'File foto tidak valid atau gagal diunggah.',
            ]);
        }

        $targetDir = storage_path('app/public/pickup-photos/' . $task->id);

        if (! is_dir($targetDir)) {
            if (! mkdir($targetDir, 0755, true) && ! is_dir($targetDir)) {
                throw ValidationException::withMessages([
                    'photo' => "Gagal membuat direktori penyimpanan: {$targetDir}",
                ]);
            }
        }

        $filename = $file->hashName();
        $file->move($targetDir, $filename);

        // Path relatif yang disimpan ke DB (untuk disk 'public')
        $path = 'pickup-photos/' . $task->id . '/' . $filename;

        if (! $path) {
            throw ValidationException::withMessages([
                'photo' => 'Gagal menyimpan foto. Coba lagi.',
            ]);
        }

        DB::transaction(function () use ($task, $data, $path, $request) {
            $existing = $task->photos()->where('type', $data['type'])->get();

            foreach ($existing as $old) {
                if (! empty($old->path)) {
                    try {
                        Storage::disk('public')->delete($old->path);
                    } catch (\Throwable $e) {
                        report($e);
                    }
                }
                $old->delete();
            }

            $task->photos()->create([
                'type' => $data['type'],
                'path' => $path,
                'uploaded_by' => $request->user()->id,
            ]);
        });

        return back()->with('success', 'Foto berhasil diunggah.');
    }

    /** FR-21 */
    public function cancel(Request $request, PickupTask $task): RedirectResponse
    {
        $this->ensureOwner($request, $task);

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

        $task->cancel($request->user(), $reason, $data['note'] ?? null);

        return redirect()->route('kurir.dashboard')
            ->with('success', 'Tugas penjemputan dibatalkan.');
    }

    /** FR-20 — chat */
    public function sendMessage(Request $request, PickupTask $task): RedirectResponse
    {
        $this->ensureOwner($request, $task);

        $data = $request->validate([
            'message' => ['required', 'string', 'max:1000'],
        ]);

        $task->communications()->create([
            'sender_id' => $request->user()->id,
            'type' => 'chat',
            'message' => trim($data['message']),
        ]);

        return back();
    }
    
    
    /** FR-20 — mengambil pesan chat secara berkala */
    public function messages(Request $request, PickupTask $task): JsonResponse
    {
        $this->ensureOwner($request, $task);

        $messages = $task->communications()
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

        return response()->json($messages);
    }


    /** FR-20 — log telepon */
    public function logCall(Request $request, PickupTask $task): RedirectResponse
    {
        $this->ensureOwner($request, $task);

        $data = $request->validate([
            'duration_sec' => ['required', 'integer', 'min:0', 'max:7200'],
        ]);

        $task->communications()->create([
            'sender_id' => $request->user()->id,
            'type' => 'call',
            'call_duration_sec' => $data['duration_sec'],
        ]);

        return back()->with('success', 'Panggilan dicatat.');
    }

    // ---------- helpers ----------

    private function ensureOwner(Request $request, PickupTask $task): void
    {
        if ((int) $task->courier_id !== (int) $request->user()->id) {
            abort(403, 'Tugas ini bukan milik Anda.');
        }
    }

    private function computeRoute(PickupTask $task): ?array
    {
        $sub = $task->submission;
        if (! $sub->pickup_latitude || ! $sub->pickup_longitude) {
            return null;
        }

        $profile = $task->courier?->courierProfile;
        $hasCourier = $profile
            && $profile->last_latitude !== null
            && $profile->last_longitude !== null;

        $destLat = (float) $sub->pickup_latitude;
        $destLng = (float) $sub->pickup_longitude;

        $distance = null;
        $durationMin = null;
        $originLat = null;
        $originLng = null;

        if ($hasCourier) {
            $originLat = (float) $profile->last_latitude;
            $originLng = (float) $profile->last_longitude;

            $distance = $this->haversineKm($originLat, $originLng, $destLat, $destLng);
            // estimasi kota: 25 km/jam rata-rata
            $durationMin = (int) ceil(($distance / 25) * 60);
        }

        $embedUrl = $hasCourier
            ? "https://maps.google.com/maps?saddr={$originLat},{$originLng}&daddr={$destLat},{$destLng}&output=embed"
            : "https://maps.google.com/maps?q={$destLat},{$destLng}&z=15&output=embed";

        $openUrl = $hasCourier
            ? "https://www.google.com/maps/dir/?api=1&origin={$originLat},{$originLng}&destination={$destLat},{$destLng}&travelmode=two-wheeler"
            : "https://www.google.com/maps/search/?api=1&query={$destLat},{$destLng}";

        return [
            'origin' => $hasCourier ? ['lat' => $originLat, 'lng' => $originLng] : null,
            'destination' => ['lat' => $destLat, 'lng' => $destLng],
            'distanceKm' => $distance !== null ? round($distance, 2) : null,
            'durationMin' => $durationMin,
            'embedUrl' => $embedUrl,
            'openUrl' => $openUrl,
            'hasCourierLocation' => $hasCourier,
        ];
    }

    private function haversineKm(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);
        $a = sin($dLat / 2) ** 2
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLng / 2) ** 2;

        return 6371 * 2 * atan2(sqrt($a), sqrt(1 - $a));
    }
}