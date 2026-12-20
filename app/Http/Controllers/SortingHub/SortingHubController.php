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

class SortingHubController extends Controller
{
    /**
     * Dashboard Utama Verification View (FR-23 / UC-25)
     */
    public function index(): Response
    {
        $formulirList = FormulirPendataanTekstil::with(['konsumen', 'peringatan'])
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('SortingHub/VerifikasiTekstil', [
            'formulirList' => $formulirList
        ]);
    }

    /**
     * Halaman Input Data Tekstil Teruji (FR-27 / UC-29)
     */
    public function pendataan(): Response
    {
        // Load verified formulirs ready for cataloging
        $verifiedFormulirs = FormulirPendataanTekstil::with('konsumen')
            ->where('status_verifikasi', 'diverifikasi')
            ->orderBy('updated_at', 'desc')
            ->get();

        // Load existing inventory stock
        $stokTekstil = DataTekstil::orderBy('created_at', 'desc')->get();

        return Inertia::render('SortingHub/PendataanTekstil', [
            'verifiedFormulirs' => $verifiedFormulirs,
            'stokTekstil'       => $stokTekstil,
        ]);
    }

    /**
     * Verifikasi & Penimbangan Fisik (FR-23 / UC-25)
     */
    public function verifikasiTekstil(Request $request, $id): RedirectResponse
    {
        $request->validate([
            'berat_aktual' => 'required|numeric|min:0.1',
            'catatan_tambahan' => 'nullable|string',
        ]);

        $formulir = FormulirPendataanTekstil::findOrFail($id);
        $formulir->update([
            'berat_aktual'      => $request->input('berat_aktual'),
            'status_verifikasi' => 'diverifikasi',
            'status_transaksi'  => 'selesai',
            'catatan_tambahan'  => $request->input('catatan_tambahan', 'Telah ditimbang dan diverifikasi fisik oleh Sorting Hub.'),
        ]);

        return redirect()->back()->with('success', 'Verifikasi dan penimbangan fisik berhasil disimpan.');
    }

    /**
     * Tolak Verifikasi Fisik
     */
    public function tolakVerifikasi(Request $request, $id): RedirectResponse
    {
        $formulir = FormulirPendataanTekstil::findOrFail($id);
        $formulir->update([
            'status_verifikasi' => 'ditolak',
            'status_transaksi'  => 'dibatalkan',
            'catatan_tambahan'  => $request->input('alasan_penolakan', 'Verifikasi fisik ditolak oleh petugas Sorting Hub.'),
        ]);

        return redirect()->back()->with('success', 'Verifikasi tekstil telah ditolak.');
    }

    /**
     * Berikan Peringatan Konsumen (FR-24 / UC-26)
     */
    public function berikanPeringatan(Request $request, $id): RedirectResponse
    {
        $request->validate([
            'alasan_peringatan' => 'required|string|min:5',
        ]);

        $formulir = FormulirPendataanTekstil::findOrFail($id);
        $formulir->update([
            'status_verifikasi' => 'peringatan',
        ]);

        PeringatanKonsumen::create([
            'formulir_id'       => $formulir->id,
            'konsumen_id'       => $formulir->konsumen_id,
            'sorting_hub_id'    => auth()->id() ?? 1,
            'alasan_peringatan' => $request->input('alasan_peringatan'),
            'is_active'          => true,
        ]);

        return redirect()->back()->with('warning', 'Peringatan berhasil diterbitkan untuk konsumen.');
    }

    /**
     * Batalkan Peringatan Konsumen
     */
    public function batalkanPeringatan($id): RedirectResponse
    {
        $formulir = FormulirPendataanTekstil::findOrFail($id);
        $formulir->update([
            'status_verifikasi' => 'diverifikasi',
        ]);

        PeringatanKonsumen::where('formulir_id', $formulir->id)->update([
            'is_active' => false,
        ]);

        return redirect()->back()->with('success', 'Status peringatan konsumen berhasil dibatalkan.');
    }

    /**
     * Simpan Spesifikasi Data Tekstil ke Stok (FR-27 / UC-29)
     */
    public function simpanDataTekstil(Request $request): RedirectResponse
    {
        $request->validate([
            'kategori_material' => 'required|string',
            'tipe_tekstil'      => 'required|string',
            'peruntukan'        => 'required|in:reuse,recycle',
            'grade_kualitas'   => 'required|string',
            'berat_bersih'      => 'required|numeric|min:0.1',
            'jumlah_item'       => 'required|integer|min:1',
            'lokasi_rak_gudang' => 'required|string',
        ]);

        DataTekstil::create([
            'kode_batch'        => 'BATCH-' . strtoupper(substr($request->kategori_material, 0, 3)) . '-' . rand(100, 999),
            'kategori_material' => $request->kategori_material,
            'tipe_tekstil'      => $request->tipe_tekstil,
            'peruntukan'        => $request->peruntukan,
            'grade_kualitas'   => $request->grade_kualitas,
            'berat_bersih'      => $request->berat_bersih,
            'jumlah_item'       => $request->jumlah_item,
            'lokasi_rak_gudang' => $request->lokasi_rak_gudang,
            'status_stok'       => 'tersedia',
            'keterangan'        => $request->input('keterangan', 'Tekstil teruji berhasil dimasukkan ke inventaris.'),
        ]);

        return redirect()->back()->with('success', 'Data tekstil teruji berhasil didata ke dalam inventaris.');
    }
}
