<?php

namespace App\Http\Controllers\Mitra;

use App\Models\TextileDelivery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DeliveryVerificationController extends BaseMitraController
{
    public function index(Request $request): Response
    {
        $mitra = $this->resolveMitra($request);

        $deliveries = TextileDelivery::with(['materialRequest.category'])
            ->where('partner_id', $mitra->id)
            ->latest()
            ->paginate(10);

        return Inertia::render('Mitra/Deliveries/Index', [
            'mitra' => $mitra,
            'deliveries' => $deliveries,
        ]);
    }

    public function show(Request $request, TextileDelivery $delivery): Response
    {
        $mitra = $this->resolveMitra($request);
        abort_if($delivery->partner_id !== $mitra->id, 403);

        $delivery->load(['materialRequest.category', 'materialRequest.warehouseTextile']);

        return Inertia::render('Mitra/Deliveries/Show', [
            'mitra' => $mitra,
            'delivery' => $delivery,
        ]);
    }

    public function verifyAndUpdateStatus(Request $request, TextileDelivery $delivery): RedirectResponse
    {
        $mitra = $this->resolveMitra($request);
        abort_if($delivery->partner_id !== $mitra->id, 403);

        $validated = $request->validate([
            'delivery_status' => ['required', Rule::in(['received', 'not_received'])],
            'verification_result' => ['required_if:delivery_status,received', 'nullable', Rule::in(['sesuai', 'tidak_sesuai', 'sebagian_sesuai'])],
            'verification_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        // Guard: Jika tekstil tidak diterima -> perbarui status & tawarkan pengaduan
        if ($validated['delivery_status'] === 'not_received') {
            $delivery->update([
                'status' => 'not_received',
                'is_verified' => false,
                'verification_notes' => $validated['verification_notes'] ?? 'Tekstil belum diterima oleh Mitra.',
            ]);

            $delivery->materialRequest()->update(['status' => 'complaint_submitted']);

            return redirect()
                ->route('mitra.complaints.index', ['delivery_id' => $delivery->id, 'category' => 'not_received'])
                ->with('error', 'Status diperbarui menjadi Tekstil Tidak Diterima. Silakan lengkapi formulir pengaduan berikut.');
        }

        // Guard: Tekstil sudah diterima -> periksa hasil verifikasi
        $isSesuai = $validated['verification_result'] === 'sesuai';

        $delivery->update([
            'status' => $isSesuai ? 'verified' : 'mismatch',
            'delivered_at' => $delivery->delivered_at ?? now(),
            'is_verified' => true,
            'verification_result' => $validated['verification_result'],
            'verification_notes' => $validated['verification_notes'] ?? null,
        ]);

        $delivery->materialRequest()->update([
            'status' => $isSesuai ? 'verified' : 'complaint_submitted',
        ]);

        if (! $isSesuai) {
            return redirect()
                ->route('mitra.complaints.index', [
                    'delivery_id' => $delivery->id,
                    'category' => 'condition_mismatch',
                ])
                ->with('error', 'Ketidaksesuaian penerimaan dicatat. Silakan ajukan pengaduan resmi beserta bukti foto.');
        }

        return back()->with('success', "Verifikasi penerimaan {$delivery->delivery_code} berhasil dikonfirmasi sesuai kebutuhan.");
    }
}
