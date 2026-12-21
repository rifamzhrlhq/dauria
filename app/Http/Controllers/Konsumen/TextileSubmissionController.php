<?php

namespace App\Http\Controllers\Konsumen;

use App\Enums\DeliveryMethod;
use App\Enums\SubmissionStatus;
use App\Services\PickupAssignmentService;
use App\Http\Requests\Konsumen\StoreTextileSubmissionRequest;
use App\Models\SortingHub;
use App\Models\SystemParameter;
use App\Models\TextileCategory;
use App\Models\TextileSubmission;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use LogicException;

class TextileSubmissionController extends BaseKonsumenController
{
    public function index(Request $request): Response
    {
        $konsumen = $this->resolveKonsumen($request);
        $statusFilter = $request->query('status', 'all');

        $submissions = TextileSubmission::with(['category', 'sortingHub:id,name,address,city'])
            ->forKonsumen($konsumen->id)
            ->filterStatus($statusFilter)
            ->latest()
            ->paginate(10)
            ->withQueryString();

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
        $konsumen = $this->resolveKonsumen($request);

        if ($submission->konsumen_id !== $konsumen->id) {
            abort(403, 'Anda tidak memiliki akses ke pengajuan ini.');
        }

        try {
            $submission->cancelByKonsumen();
        } catch (LogicException $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }

        return redirect()->back()->with('success', "Pengajuan {$submission->submission_code} berhasil dibatalkan.");
    }

    public function show(Request $request, TextileSubmission $submission): Response
    {
        $konsumen = $this->resolveKonsumen($request);

        if ($submission->konsumen_id !== $konsumen->id) {
            abort(403, 'Anda tidak memiliki akses ke pengajuan ini.');
        }

        $submission->load(['category', 'sortingHub']);

        return Inertia::render('Konsumen/Submissions/Show', [
            'submission' => $submission,
            'statusOptions' => SubmissionStatus::options(),
        ]);
    }
}