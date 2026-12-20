<?php

namespace App\Http\Controllers\SortingHub;

use App\Http\Controllers\Controller;
use App\Models\FormulirPendataanTekstil;
use App\Models\PeringatanKonsumen;
use App\Models\DataTekstil;
use App\Http\Requests\SortingHub\VerifikasiTekstilRequest;
use App\Http\Requests\SortingHub\BerikanPeringatanRequest;
use App\Http\Requests\SortingHub\PerbaruiStatusRequest;
use App\Http\Requests\SortingHub\SimpanDataTekstilRequest;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;

class SortingHubController extends Controller
{
    public function index(): Response
    {
        $formulirList = FormulirPendataanTekstil::with(['konsumen', 'peringatan'])
            ->latest()
            ->get();

        return Inertia::render('SortingHub/VerifikasiTekstil', [
            'formulirList' => $formulirList
        ]);
    }

    public function verifikasiTekstil(VerifikasiTekstilRequest $request, $id): RedirectResponse
    {
        $validated = $request->validated();

        $formulir = FormulirPendataanTekstil::findOrFail($id);
        $formulir->update([
            'berat_aktual' => $validated['berat_aktual'],
            'status_verifikasi' => 'diverifikasi',
            'status_transaksi' => 'selesai',
            'catatan_tambahan' => $validated['catatan_tambahan'] ?? null,
        ]);

        return redirect()->back()->with('success', 'Tekstil berhasil diverifikasi dan ditimbang.');
    }

    public function berikanPeringatan(BerikanPeringatanRequest $request, $id): RedirectResponse
    {
        $validated = $request->validated();

        $formulir = FormulirPendataanTekstil::findOrFail($id);

        PeringatanKonsumen::create([
            'formulir_id' => $formulir->id,
            'konsumen_id' => $formulir->konsumen_id,
            'sorting_hub_id' => auth()->id() ?? 1,
            'alasan_peringatan' => $validated['alasan_peringatan'],
            'is_active' => true,
        ]);

        $formulir->update([
            'status_verifikasi' => 'peringatan',
        ]);

        return redirect()->back()->with('success', 'Peringatan data fiktif berhasil diterbitkan kepada konsumen.');
    }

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

    public function perbaruiStatus(PerbaruiStatusRequest $request, $id): RedirectResponse
    {
        $validated = $request->validated();

        $formulir = FormulirPendataanTekstil::findOrFail($id);
        $formulir->update([
            'status_verifikasi' => $validated['status_verifikasi'],
            'status_transaksi' => $validated['status_transaksi'],
        ]);

        return redirect()->back()->with('success', 'Status formulir pendataan berhasil diperbarui.');
    }

    public function simpanDataTekstil(SimpanDataTekstilRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        DataTekstil::create([
            'kode_batch' => 'BATCH-' . strtoupper(Str::random(8)),
            'kategori_material' => $validated['kategori_material'],
            'tipe_tekstil' => $validated['tipe_tekstil'],
            'peruntukan' => $validated['peruntukan'],
            'grade_kualitas' => $validated['grade_kualitas'],
            'berat_bersih' => $validated['berat_bersih'],
            'jumlah_item' => $validated['jumlah_item'],
            'lokasi_rak_gudang' => $validated['lokasi_rak_gudang'] ?? null,
            'status_stok' => 'tersedia',
            'keterangan' => $validated['keterangan'] ?? null,
        ]);

        return redirect()->back()->with('success', 'Data tekstil teruji berhasil didata ke dalam inventaris.');
    }
}
