<?php

namespace App\Http\Controllers\Gudang;

use App\Http\Controllers\Controller;
use App\Models\DataTekstil;
use App\Models\FormulirPermintaanTekstil;
use App\Models\PengirimanTekstil;
use App\Models\FormulirPengaduan;
use App\Models\PesanKomunikasi;
use App\Http\Requests\Gudang\UpdateStokRequest;
use App\Http\Requests\Gudang\OrganisirPengirimanRequest;
use App\Http\Requests\Gudang\VerifikasiPengaduanRequest;
use App\Http\Requests\Gudang\KirimPesanRequest;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;

class GudangController extends Controller
{
    public function index(): Response
    {
        $stokTekstil = DataTekstil::latest()->get();
        return Inertia::render('Gudang/PengelolaanStok', [
            'stokTekstil' => $stokTekstil
        ]);
    }

    public function updateStok(UpdateStokRequest $request, $id): RedirectResponse
    {
        $validated = $request->validated();

        $stok = DataTekstil::findOrFail($id);
        $stok->update($validated);

        return redirect()->back()->with('success', 'Data stok tekstil berhasil diperbarui.');
    }

    public function deleteDataTekstil($id): RedirectResponse
    {
        $stok = DataTekstil::findOrFail($id);
        $stok->delete();

        return redirect()->back()->with('success', 'Data stok tekstil berhasil dihapus.');
    }

    public function lihatFormulirPermintaan(): Response
    {
        $permintaanList = FormulirPermintaanTekstil::with('mitra')
            ->latest()
            ->get();

        $stokTersedia = DataTekstil::where('status_stok', 'tersedia')->get();

        return Inertia::render('Gudang/PermintaanPengiriman', [
            'permintaanList' => $permintaanList,
            'stokTersedia' => $stokTersedia,
        ]);
    }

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

    public function organisirPengiriman(OrganisirPengirimanRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $permintaan = FormulirPermintaanTekstil::findOrFail($validated['permintaan_id']);

        PengirimanTekstil::create([
            'permintaan_id' => $permintaan->id,
            'staf_gudang_id' => auth()->id() ?? 1,
            'kode_pengiriman' => 'SHIP-' . strtoupper(Str::random(8)),
            'jadwal_pengiriman' => $validated['jadwal_pengiriman'],
            'rute_tujuan' => $validated['rute_tujuan'],
            'status_pengiriman' => 'dijadwalkan',
            'catatan_logistik' => $validated['catatan_logistik'] ?? 'Pengiriman disiapkan oleh Staf Gudang.',
        ]);

        DataTekstil::whereIn('id', $validated['selected_tekstil_ids'])
            ->update(['status_stok' => 'dialokasikan']);

        $permintaan->update(['status_permintaan' => 'processing']);

        return redirect()->back()->with('success', 'Pengiriman tekstil berhasil diorganisir dan dijadwalkan.');
    }

    public function lihatPengaduan(): Response
    {
        $pengaduanList = FormulirPengaduan::with(['mitra', 'pengiriman'])
            ->latest()
            ->get();

        return Inertia::render('Gudang/VerifikasiPengaduan', [
            'pengaduanList' => $pengaduanList,
        ]);
    }

    public function eksekusiVerifikasiPengaduan(VerifikasiPengaduanRequest $request, $id): RedirectResponse
    {
        $validated = $request->validated();

        $pengaduan = FormulirPengaduan::findOrFail($id);
        $pengaduan->update([
            'hasil_verifikasi' => $validated['hasil_verifikasi'],
            'alasan_penolakan' => $validated['alasan_penolakan'] ?? null,
        ]);

        if ($validated['hasil_verifikasi'] === 'diterima') {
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

    public function kirimPesanChat(KirimPesanRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        PesanKomunikasi::create([
            'sender_id' => auth()->id() ?? 1,
            'receiver_id' => $validated['receiver_id'],
            'permintaan_id' => $validated['permintaan_id'] ?? null,
            'pesan' => $validated['pesan'],
        ]);

        return redirect()->back()->with('success', 'Pesan chat berhasil dikirim ke mitra.');
    }
}
