<?php

namespace App\Http\Controllers\Gudang;

use App\Http\Controllers\Controller;
use App\Models\MaterialRequest;
use App\Models\MitraComplaint;
use App\Models\PesanKomunikasi;
use App\Models\TextileDelivery;
use App\Models\WarehouseTextile;
use App\Models\WarehouseMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class GudangController extends Controller
{
    /**
     * Menampilkan dashboard dan manajemen stok inventaris gudang .
     */
    public function index(): Response
    {
        $stokTekstil = WarehouseTextile::with('category')
            ->latest()
            ->get()
            ->map(fn($item) => [
                'id' => $item->id,
                'textile_code' => $item->textile_code ?? ('WHT-' . str_pad($item->id, 4, '0', STR_PAD_LEFT)),
                'kategori_material' => $item->category?->name ?? 'Campuran',
                'material' => $item->material ?? '-',
                'grade' => $item->grade ?? '-',
                'allocation_type' => $item->allocation_type,
                'available_weight_kg' => $item->available_weight_kg ?? 0,
                'available_quantity' => $item->available_quantity ?? 0,
                'rack_location' => $item->rack_location ?? '',
                'availability_status' => $item->availability_status,
                'description' => $item->description ?? '',
            ]);

        return Inertia::render('Gudang/PengelolaanStok', [
            'stokTekstil' => $stokTekstil,
        ]);
    }

    /**
     * Mengorganisir/memperbarui data stok tekstil (.
     */
    public function updateStok(Request $request, $id): RedirectResponse
    {
        $validated = $request->validate([
            'material' => 'required|string',
            'grade' => 'nullable|string',
            'allocation_type' => 'required|in:reuse,recycle',
            'availability_status' => 'required|in:available,limited,out_of_stock',
            'available_quantity' => 'nullable|integer|min:0',
            'available_weight_kg' => 'nullable|numeric|min:0',
            'rack_location' => 'nullable|string|max:255',
            'description' => 'nullable|string',
        ]);

        $stok = WarehouseTextile::findOrFail($id);
        $stok->update($validated);

        return redirect()->back()->with('success', 'Data stok tekstil berhasil diperbarui.');
    }

    /**
     * Menghapus data stok tekstil dari database .
     */
    public function deleteDataTekstil($id): RedirectResponse
    {
        $stok = WarehouseTextile::findOrFail($id);
        $stok->delete();

        return redirect()->back()->with('success', 'Data stok tekstil berhasil dihapus.');
    }

    /**
     * Melihat formulir permintaan dari mitra, mencocokkan stok, dan riwayat pesan chat .
     */
    public function lihatFormulirPermintaan(): Response
    {
        $permintaanList = MaterialRequest::with(['mitra', 'category', 'warehouseTextile', 'delivery'])
            ->latest()
            ->get();

        $stokTersedia = WarehouseTextile::with('category')
            ->where('availability_status', '!=', 'out_of_stock')
            ->get();

        // Ambil riwayat pesan komunikasi terintegrasi database
        $pesanList = PesanKomunikasi::with(['sender', 'receiver'])
            ->orderBy('created_at', 'asc')
            ->get();

        return Inertia::render('Gudang/PermintaanPengiriman', [
            'permintaanList' => $permintaanList,
            'stokTersedia' => $stokTersedia,
            'pesanList' => $pesanList,
        ]);
    }

    /**
     * Algoritma pencocokan kebutuhan tekstil mitra dengan stok gudang .
     */
    public function cocokkanKebutuhanTekstil($permintaanId)
    {
        $permintaan = MaterialRequest::findOrFail($permintaanId);

        $matchedStock = WarehouseTextile::with('category')
            ->where('availability_status', '!=', 'out_of_stock')
            ->where('allocation_type', $permintaan->request_type)
            ->where('material', 'like', '%' . $permintaan->material_needed . '%')
            ->get();

        return response()->json([
            'permintaan' => $permintaan,
            'matched_stock' => $matchedStock,
        ]);
    }

    /**
     * Mengorganisir pengiriman tekstil ke mitra .
     */
    public function organisirPengiriman(Request $request): RedirectResponse
    {
        $request->validate([
            'permintaan_id' => 'required|exists:material_requests,id',
            'jadwal_pengiriman' => 'required|date',
            'rute_tujuan' => 'required|string',
            'selected_tekstil_ids' => 'required|array',
            'selected_tekstil_ids.*' => 'exists:warehouse_textiles,id',
        ]);

        $permintaan = MaterialRequest::findOrFail($request->permintaan_id);

        TextileDelivery::create([
            'delivery_code' => 'SHP-' . date('Y') . '-' . strtoupper(Str::random(4)),
            'material_request_id' => $permintaan->id,
            'mitra_id' => $permintaan->mitra_id,
            'kurir_name' => $request->input('kurir_name', 'Armada Logistik Dauria'),
            'route_info' => $request->rute_tujuan,
            'scheduled_at' => $request->jadwal_pengiriman,
            'status' => 'scheduled',
            'is_verified' => false,
            'verification_notes' => $request->catatan_logistik ?? 'Pengiriman disiapkan oleh Staf Gudang.',
        ]);

        WarehouseTextile::whereIn('id', $request->selected_tekstil_ids)
            ->update(['availability_status' => 'limited']);

        $permintaan->update(['status' => 'processing']);

        return redirect()->back()->with('success', 'Pengiriman tekstil berhasil diorganisir dan dijadwalkan.');
    }

    /**
     * Menampilkan dan memverifikasi form pengaduan dari mitra.
     */
    public function lihatPengaduan(): Response
    {
        $pengaduanList = MitraComplaint::with(['mitra', 'materialRequest', 'delivery'])
            ->latest()
            ->get();

        return Inertia::render('Gudang/VerifikasiPengaduan', [
            'pengaduanList' => $pengaduanList,
        ]);
    }

    /**
     * Memverifikasi / Menolak pengaduan mitra .
     */
    public function eksekusiVerifikasiPengaduan(Request $request, $id): RedirectResponse
    {
        $request->validate([
            'hasil_verifikasi' => 'required|in:diterima,ditolak',
            'alasan_penolakan' => 'nullable|required_if:hasil_verifikasi,ditolak|string',
        ]);

        $pengaduan = MitraComplaint::with('delivery')->findOrFail($id);
        $diterima = $request->hasil_verifikasi === 'diterima';

        $pengaduan->update([
            'status' => $diterima ? 'approved' : 'rejected',
            'warehouse_response' => $diterima
                ? 'Pengaduan diterima. Pengiriman pengganti sedang dijadwalkan.'
                : $request->alasan_penolakan,
        ]);

        if ($diterima && $pengaduan->delivery) {
            TextileDelivery::create([
                'delivery_code' => 'RPL-' . date('Y') . '-' . strtoupper(Str::random(4)),
                'material_request_id' => $pengaduan->material_request_id,
                'mitra_id' => $pengaduan->mitra_id,
                'kurir_name' => $pengaduan->delivery->kurir_name ?? 'Armada Logistik Dauria',
                'route_info' => $pengaduan->delivery->route_info,
                'scheduled_at' => now()->addDays(2),
                'status' => 'scheduled',
                'is_verified' => false,
                'verification_notes' => 'Pengiriman barang pengganti atas klaim pengaduan diterima.',
            ]);
        }

        return redirect()->back()->with('success', 'Hasil verifikasi pengaduan berhasil disimpan.');
    }

    /**
     * Mengirim pesan chat ke mitra dan menyimpannya ke database.
     */
    public function kirimPesanChat(Request $request): RedirectResponse
    {
        $request->validate([
            'receiver_id' => 'required|exists:managed_accounts,id', // ini mitra_id
            'permintaan_id' => 'nullable|exists:material_requests,id',
            'pesan' => 'required|string|max:2000',
        ]);

        WarehouseMessage::create([
            'mitra_id' => $request->receiver_id,
            'material_request_id' => $request->permintaan_id,
            'sender_role' => 'staf_gudang',
            'sender_name' => auth()->user()?->name ?? 'Staf Gudang',
            'message' => $request->pesan,
            'is_read' => false,
        ]);

        return redirect()->back()->with('success', 'Pesan chat berhasil dikirim ke mitra.');
    }
}
