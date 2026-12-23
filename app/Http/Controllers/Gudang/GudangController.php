<?php

namespace App\Http\Controllers\Gudang;

use App\Http\Controllers\Controller;
use App\Models\DataTekstil;
use App\Models\FormulirPermintaanTekstil;
use App\Models\PengirimanTekstil;
use App\Models\FormulirPengaduan;
use App\Models\PesanKomunikasi;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;

class GudangController extends Controller
{
    /**
     * Menampilkan dashboard dan manajemen stok inventaris gudang (FR-30, FR-37).
     */
    public function index(): Response
    {
        $stokTekstil = DataTekstil::latest()->get();
        return Inertia::render('Gudang/PengelolaanStok', [
            'stokTekstil' => $stokTekstil
        ]);
    }

    /**
     * Mengorganisir/memperbarui data stok tekstil (FR-30 / UC-32).
     */
    public function updateStok(Request $request, $id): RedirectResponse
    {
        $request->validate([
            'kategori_material' => 'required|string',
            'tipe_tekstil' => 'required|string',
            'grade_kualitas' => 'required|string',
            'berat_bersih' => 'required|numeric',
            'lokasi_rak_gudang' => 'required|string',
            'status_stok' => 'required|in:tersedia,dialokasikan,terdistribusi',
        ]);

        $stok = DataTekstil::findOrFail($id);
        $stok->update($request->all());

        return redirect()->back()->with('success', 'Data stok tekstil berhasil diperbarui.');
    }

    /**
     * Menghapus data stok tekstil dari database (FR-30 Alternative Flow A2).
     */
    public function deleteDataTekstil($id): RedirectResponse
    {
        $stok = DataTekstil::findOrFail($id);
        $stok->delete();

        return redirect()->back()->with('success', 'Data stok tekstil berhasil dihapus.');
    }

    /**
     * Melihat formulir permintaan dari mitra, mencocokkan stok, dan riwayat pesan chat (FR-28, FR-31, FR-32).
     */
    public function lihatFormulirPermintaan(): Response
    {
        $permintaanList = FormulirPermintaanTekstil::with('mitra')
            ->latest()
            ->get();

        $stokTersedia = DataTekstil::where('status_stok', 'tersedia')->get();

        // Ambil riwayat pesan komunikasi terintegrasi database (FR-32 / UC-34)
        $pesanList = PesanKomunikasi::with(['sender', 'receiver'])
            ->orderBy('created_at', 'asc')
            ->get();

        return Inertia::render('Gudang/PermintaanPengiriman', [
            'permintaanList' => $permintaanList,
            'stokTersedia'   => $stokTersedia,
            'pesanList'      => $pesanList,
        ]);
    }

    /**
     * Algoritma pencocokan kebutuhan tekstil mitra dengan stok gudang (FR-31 / UC-33).
     */
    public function cocokkanKebutuhanTekstil($permintaanId)
    {
        $permintaan = FormulirPermintaanTekstil::findOrFail($permintaanId);

        $matchedStock = DataTekstil::where('status_stok', 'tersedia')
            ->where('kategori_material', $permintaan->kategori_material)
            ->where('peruntukan', $permintaan->peruntukan)
            ->get();

        return response()->json([
            'permintaan' => $permintaan,
            'matched_stock' => $matchedStock,
        ]);
    }

    /**
     * Mengorganisir pengiriman tekstil ke mitra (FR-29 / UC-31).
     */
    public function organisirPengiriman(Request $request): RedirectResponse
    {
        $request->validate([
            'permintaan_id' => 'required|exists:formulir_permintaan_tekstil,id',
            'jadwal_pengiriman' => 'required|date',
            'rute_tujuan' => 'required|string',
            'selected_tekstil_ids' => 'required|array',
        ]);

        $permintaan = FormulirPermintaanTekstil::findOrFail($request->permintaan_id);

        PengirimanTekstil::create([
            'permintaan_id' => $permintaan->id,
            'staf_gudang_id' => auth()->id() ?? 1,
            'kode_pengiriman' => 'SHIP-' . strtoupper(Str::random(8)),
            'jadwal_pengiriman' => $request->jadwal_pengiriman,
            'rute_tujuan' => $request->rute_tujuan,
            'status_pengiriman' => 'dijadwalkan',
            'catatan_logistik' => $request->catatan_logistik ?? 'Pengiriman disiapkan oleh Staf Gudang.',
        ]);

        DataTekstil::whereIn('id', $request->selected_tekstil_ids)
            ->update(['status_stok' => 'dialokasikan']);

        $permintaan->update(['status_permintaan' => 'processing']);

        return redirect()->back()->with('success', 'Pengiriman tekstil berhasil diorganisir dan dijadwalkan.');
    }

    /**
     * Menampilkan dan memverifikasi form pengaduan dari mitra (FR-34, FR-35, FR-36).
     */
    public function lihatPengaduan(): Response
    {
        $pengaduanList = FormulirPengaduan::with(['mitra', 'pengiriman'])
            ->latest()
            ->get();

        return Inertia::render('Gudang/VerifikasiPengaduan', [
            'pengaduanList' => $pengaduanList,
        ]);
    }

    /**
     * Memverifikasi / Menolak pengaduan mitra (FR-35, FR-36 / UC-37, UC-38).
     */
    public function eksekusiVerifikasiPengaduan(Request $request, $id): RedirectResponse
    {
        $request->validate([
            'hasil_verifikasi' => 'required|in:diterima,ditolak',
            'alasan_penolakan' => 'nullable|required_if:hasil_verifikasi,ditolak|string',
        ]);

        $pengaduan = FormulirPengaduan::findOrFail($id);
        $pengaduan->update([
            'hasil_verifikasi' => $request->hasil_verifikasi,
            'alasan_penolakan' => $request->alasan_penolakan,
        ]);

        if ($request->hasil_verifikasi === 'diterima') {
            PengirimanTekstil::create([
                'permintaan_id' => $pengaduan->pengiriman->permintaan_id,
                'staf_gudang_id' => auth()->id() ?? 1,
                'kode_pengiriman' => 'REPLACE-' . strtoupper(Str::random(8)),
                'jadwal_pengiriman' => now()->addDays(2),
                'rute_tujuan' => $pengaduan->pengiriman->rute_tujuan,
                'status_pengiriman' => 'dijadwalkan',
                'catatan_logistik' => 'Pengiriman barang pengganti atas klaim pengaduan diterima.',
            ]);
        }

        return redirect()->back()->with('success', 'Hasil verifikasi pengaduan berhasil disimpan.');
    }

    /**
     * Mengirim pesan chat ke mitra dan menyimpannya ke database (FR-32 / UC-34).
     */
    public function kirimPesanChat(Request $request): RedirectResponse
    {
        $request->validate([
            'receiver_id' => 'required|exists:managed_accounts,id',
            'permintaan_id' => 'nullable|exists:formulir_permintaan_tekstil,id',
            'pesan' => 'required|string',
        ]);

        PesanKomunikasi::create([
            'sender_id' => auth()->id() ?? 1,
            'receiver_id' => $request->receiver_id,
            'permintaan_id' => $request->permintaan_id,
            'pesan' => $request->pesan,
        ]);

        return redirect()->back()->with('success', 'Pesan chat berhasil dikirim ke mitra.');
    }
}
