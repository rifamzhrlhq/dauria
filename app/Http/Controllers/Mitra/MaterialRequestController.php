<?php

namespace App\Http\Controllers\Mitra;

use App\Http\Requests\Mitra\StoreMaterialRequest;
use App\Models\MaterialRequest;
use App\Models\TextileCategory;
use App\Models\WarehouseTextile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MaterialRequestController extends BaseMitraController
{
    public function index(Request $request): Response
    {
        $mitra = $this->resolveMitra($request);
        $tab = $request->query('tab', 'requests'); // 'requests' atau 'reservations'

        $items = MaterialRequest::with(['category', 'warehouseTextile', 'delivery'])
            ->where('partner_id', $mitra->id)
            ->where('is_reservation', $tab === 'reservations')
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(fn (MaterialRequest $req) => [
                'id' => $req->id,
                'request_code' => $req->request_code,
                'request_type' => $req->request_type,
                'is_reservation' => $req->is_reservation,
                'material_needed' => $req->material_needed,
                'category_name' => $req->category?->name ?? 'Campuran',
                'requested_quantity' => $req->requested_quantity,
                'requested_weight_kg' => $req->requested_weight_kg,
                'needed_date' => $req->needed_date,
                'notes' => $req->notes,
                'status' => $req->status->value,
                'status_label' => $req->status->label(),
                'status_color' => $req->status->color(),
                'delivery_id' => $req->delivery?->id,
                'created_at' => $req->created_at->format('d M Y H:i'),
            ]);

        return Inertia::render('Mitra/Requests/Index', [
            'mitra' => $mitra,
            'items' => $items,
            'activeTab' => $tab,
        ]);
    }

    public function create(Request $request): Response
    {
        $mitra = $this->resolveMitra($request);
        $selectedTextile = null;

        if ($request->filled('textile_id')) {
            $selectedTextile = WarehouseTextile::with('category')->find($request->query('textile_id'));
        }

        return Inertia::render('Mitra/Requests/Create', [
            'mitra' => $mitra,
            'categories' => TextileCategory::where('is_active', true)->get(),
            'availableTextiles' => WarehouseTextile::with('category')->get(),
            'selectedTextile' => $selectedTextile,
            'defaultReserveMode' => (bool) $request->boolean('reserve'),
        ]);
    }

    public function store(StoreMaterialRequest $request): RedirectResponse
    {
        $mitra = $this->resolveMitra($request);
        $data = $request->validated();

        $isReservation = (bool) ($data['is_reservation'] ?? false);
        $matchedStock = null;

        if (! empty($data['warehouse_textile_id'])) {
            $matchedStock = WarehouseTextile::find($data['warehouse_textile_id']);
        } else {
            // Pencocokan kebutuhan otomatis dengan stok gudang
            $matchedStock = WarehouseTextile::where('allocation_type', $data['request_type'])
                ->where('availability_status', '!=', 'out_of_stock')
                ->where('material', 'like', '%' . $data['material_needed'] . '%')
                ->first();
        }

        // Jika stok tidak tersedia & bukan mode reservasi, arahkan ke konfirmasi reservasi
        if (! $isReservation && (! $matchedStock || ! $matchedStock->isAvailable())) {
            $isReservation = true;
        }

        $status = $isReservation ? 'reserved' : ($matchedStock ? 'matched' : 'submitted');

        $materialRequest = MaterialRequest::create([
            'partner_id' => $mitra->id,
            'warehouse_textile_id' => $matchedStock?->id,
            'textile_category_id' => $data['textile_category_id'] ?? $matchedStock?->textile_category_id,
            'request_type' => $data['request_type'],
            'is_reservation' => $isReservation,
            'material_needed' => $data['material_needed'],
            'requested_quantity' => $data['request_type'] === 'reuse' ? $data['requested_quantity'] : null,
            'requested_weight_kg' => $data['request_type'] === 'recycle' ? $data['requested_weight_kg'] : null,
            'needed_date' => $data['needed_date'] ?? null,
            'status' => $status,
            'notes' => $data['notes'] ?? null,
        ]);

        $message = $isReservation
            ? "Stok belum mencukupi. Permintaan dicatat sebagai Reservasi ({$materialRequest->request_code})."
            : "Permintaan tekstil ({$materialRequest->request_code}) berhasil diajukan & dicocokkan dengan gudang.";

        return redirect()
            ->route('mitra.requests.index', ['tab' => $isReservation ? 'reservations' : 'requests'])
            ->with('success', $message);
    }

    public function cancel(Request $request, MaterialRequest $materialRequest): RedirectResponse
    {
        $mitra = $this->resolveMitra($request);
        abort_if($materialRequest->partner_id !== $mitra->id, 403);

        if (! in_array($materialRequest->status->value, ['draft', 'submitted', 'validating', 'matched', 'reserved'])) {
            return back()->with('error', 'Permintaan yang sudah diproses gudang tidak dapat dibatalkan.');
        }

        $materialRequest->update(['status' => 'cancelled']);

        return back()->with('success', "Pengajuan {$materialRequest->request_code} berhasil dibatalkan.");
    }
}
