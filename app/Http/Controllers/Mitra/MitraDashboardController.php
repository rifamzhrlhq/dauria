<?php

namespace App\Http\Controllers\Mitra;

use App\Models\MaterialRequest;
use App\Models\TextileDelivery;
use App\Models\WarehouseMessage;
use App\Models\WarehouseTextile;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MitraDashboardController extends BaseMitraController
{
    public function index(Request $request): Response
    {
        $mitra = $this->resolveMitra($request);

        $activeRequestsCount = MaterialRequest::where('partner_id', $mitra->id)
            ->where('is_reservation', false)
            ->whereNotIn('status', ['verified', 'cancelled'])
            ->count();

        $inTransitCount = TextileDelivery::where('partner_id', $mitra->id)
            ->whereIn('status', ['in_transit', 'received'])
            ->count();

        $totalReceivedWeight = MaterialRequest::where('partner_id', $mitra->id)
            ->where('status', 'verified')
            ->sum('requested_weight_kg');

        $totalReceivedQty = MaterialRequest::where('partner_id', $mitra->id)
            ->where('status', 'verified')
            ->sum('requested_quantity');

        $activeRequests = MaterialRequest::with(['category', 'delivery'])
            ->where('partner_id', $mitra->id)
            ->where('is_reservation', false)
            ->latest()
            ->take(5)
            ->get()
            ->map(fn (MaterialRequest $req) => [
                'id' => $req->id,
                'request_code' => $req->request_code,
                'request_type' => $req->request_type,
                'material_needed' => $req->material_needed,
                'category_name' => $req->category?->name ?? 'Umum',
                'requested_quantity' => $req->requested_quantity,
                'requested_weight_kg' => $req->requested_weight_kg,
                'needed_date' => $req->needed_date,
                'status' => $req->status->value,
                'status_label' => $req->status->label(),
                'status_color' => $req->status->color(),
                'delivery_id' => $req->delivery?->id,
            ]);

        $reservations = MaterialRequest::with('category')
            ->where('partner_id', $mitra->id)
            ->where('is_reservation', true)
            ->latest()
            ->take(4)
            ->get()
            ->map(fn (MaterialRequest $res) => [
                'id' => $res->id,
                'request_code' => $res->request_code,
                'request_type' => $res->request_type,
                'material_needed' => $res->material_needed,
                'requested_quantity' => $res->requested_quantity,
                'requested_weight_kg' => $res->requested_weight_kg,
                'needed_date' => $res->needed_date,
                'status' => $res->status->value,
                'status_label' => $res->status->label(),
                'status_color' => $res->status->color(),
            ]);

        $availableTextiles = WarehouseTextile::with('category')
            ->where('availability_status', '!=', 'out_of_stock')
            ->latest()
            ->take(4)
            ->get();

        $unreadMessagesCount = WarehouseMessage::where('partner_id', $mitra->id)
            ->where('sender_role', 'warehouse')
            ->where('is_read', false)
            ->count();

        return Inertia::render('Mitra/Dashboard', [
            'mitra' => $mitra,
            'stats' => [
                'active_requests' => $activeRequestsCount,
                'in_transit' => $inTransitCount,
                'total_received_weight' => (float) $totalReceivedWeight,
                'total_received_qty' => (int) $totalReceivedQty,
                'unread_messages' => $unreadMessagesCount,
            ],
            'activeRequests' => $activeRequests,
            'reservations' => $reservations,
            'availableTextiles' => $availableTextiles,
        ]);
    }
}
