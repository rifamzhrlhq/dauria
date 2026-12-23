<?php

namespace App\Http\Controllers\SortingHub;

use App\Http\Controllers\Controller;
use App\Models\FormulirPendataanTekstil;
use App\Models\PeringatanKonsumen;
use App\Models\DataTekstil;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;

class SortingHubController extends Controller
{
    /**
     * Menampilkan daftar formulir pendataan konsumen yang masuk ke Sorting Hub.
     */
    public function index(): Response
    {
        $formulirList = FormulirPendataanTekstil::with(['konsumen', 'peringatan'])
            ->latest()
            ->get();

        return Inertia::render('SortingHub/VerifikasiTekstil', [
            'formulirList' => $formulirList
        ]);
    }

    /**
     * Memverifikasi kondisi fisik dan berat aktual tekstil dari konsumen.
     */
    public function verifikasiTekstil(Request $request, $id): RedirectResponse
    {
        $request->validate([
            'berat_aktual' => 'required|numeric|min:0.1',
            'catatan_tambahan' => 'nullable|string',
        ]);

        $formulir = FormulirPendataanTekstil::findOrFail($id);
        $formulir->update([
            'berat_aktual' => $request->berat_aktual,
            'status_verifikasi' => 'diverifikasi',
            'status_transaksi' => 'selesai',
            'catatan_tambahan' => $request->catatan_tambahan,
        ]);

        return redirect()->back()->with('success', 'Tekstil berhasil diverifikasi dan ditimbang.');
    }

    /**
     * Memberikan peringatan kepada konsumen atas ketidaksesuaian/data fiktif.
     */
    public function berikanPeringatan(Request $request, $id): RedirectResponse
    {
        $request->validate([
            'alasan_peringatan' => 'required|string|max:255',
        ]);

        $formulir = FormulirPendataanTekstil::findOrFail($id);

        PeringatanKonsumen::create([
            'formulir_id' => $formulir->id,
            'konsumen_id' => $formulir->konsumen_id,
            'sorting_hub_id' => auth()->id() ?? 1,
            'alasan_peringatan' => $request->alasan_peringatan,
            'is_active' => true,
        ]);

        $formulir->update([
            'status_verifikasi' => 'peringatan',
        ]);

        return redirect()->back()->with('success', 'Peringatan berhasil diterbitkan kepada konsumen.');
    }

    /**
     * Membatalkan peringatan yang telah diterbitkan .
     */
    public function batalkanPeringatan($id): RedirectResponse
    {
        $formulir = FormulirPendataanTekstil::findOrFail($id);

        PeringatanKonsumen::where('formulir_id', $formulir->id)
            ->update(['is_active' => false]);

        $formulir->update([
            'status_verifikasi' => 'pending',
        ]);

        return redirect()->back()->with('success', 'Peringatan berhasil dibatalkan.');
    }

    /**
     * Memperbarui status formulir pendataan konsumen.
     */
    public function perbaruiStatus(Request $request, $id): RedirectResponse
    {
        $request->validate([
            'status_verifikasi' => 'required|in:pending,diverifikasi,peringatan,ditolak',
            'status_transaksi' => 'required|in:menunggu_kedatangan,dalam_proses,selesai,dibatalkan',
        ]);

        $formulir = FormulirPendataanTekstil::findOrFail($id);
        $formulir->update([
            'status_verifikasi' => $request->status_verifikasi,
            'status_transaksi' => $request->status_transaksi,
        ]);

        return redirect()->back()->with('success', 'Status formulir pendataan berhasil diperbarui.');
    }

    public function pendataan(): Response
    {
        $formulirDiverifikasi = FormulirPendataanTekstil::with('konsumen')
            ->where('status_verifikasi', 'diverifikasi')
            ->latest()
            ->get();
        
        return Inertia::render('SortingHub/VerifikasiTekstil', [ 
            'formulirDiverifikasi' => $formulirDiverifikasi 
        ]);
    }

    /**
     * Menginput data tekstil yang telah diverifikasi ke dalam inventaris terpusat.
     */
    public function simpanDataTekstil(Request $request): RedirectResponse
    {
        $request->validate([
            'kategori_material' => 'required|string',
            'tipe_tekstil' => 'required|string',
            'peruntukan' => 'required|in:reuse,recycle',
            'grade_kualitas' => 'required|string',
            'berat_bersih' => 'required|numeric|min:0.1',
            'jumlah_item' => 'required|integer|min:1',
            'lokasi_rak_gudang' => 'nullable|string',
            'keterangan' => 'nullable|string',
        ]);

        DataTekstil::create([
            'kode_batch' => 'BATCH-' . strtoupper(Str::random(8)),
            'kategori_material' => $request->kategori_material,
            'tipe_tekstil' => $request->tipe_tekstil,
            'peruntukan' => $request->peruntukan,
            'grade_kualitas' => $request->grade_kualitas,
            'berat_bersih' => $request->berat_bersih,
            'jumlah_item' => $request->jumlah_item,
            'lokasi_rak_gudang' => $request->lokasi_rak_gudang,
            'status_stok' => 'tersedia',
            'keterangan' => $request->keterangan,
        ]);

        return redirect()->back()->with('success', 'Data tekstil berhasil didata ke dalam inventaris.');
    }
}
