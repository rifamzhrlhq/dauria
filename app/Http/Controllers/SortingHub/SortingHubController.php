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
use Illuminate\Support\Facades\Auth;
use App\Models\TextileSubmission;

class SortingHubController extends Controller
{
    public function index(): Response
    {
        // Tarik setoran tekstil konsumen yang belum masuk ke formulir_pendataan_tekstil
        $submissions = TextileSubmission::all();

        foreach ($submissions as $submission) {
            $metodePengiriman = match ($submission->delivery_method) {
                'self_dropoff', 'pengiriman_mandiri' => 'self_dropoff',
                default => 'kurir',
            };

            FormulirPendataanTekstil::firstOrCreate(
                ['textile_submission_id' => $submission->id],
                [
                    'konsumen_id' => $submission->konsumen_id,
                    'kode_formulir' => $submission->submission_code,
                    'estimasi_berat' => $submission->estimated_weight_grams / 1000,
                    'berat_aktual' => $submission->actual_weight_grams
                        ? $submission->actual_weight_grams / 1000
                        : null,
                    'foto_tumpukan' => $submission->photo_path,
                    'metode_pengiriman' => $metodePengiriman,
                    'status_verifikasi' => 'pending',
                    'status_transaksi' => 'menunggu_kedatangan',
                    'catatan_tambahan' => $submission->notes,
                ]
            );
        }

        $formulirList = FormulirPendataanTekstil::with(['konsumen', 'peringatan', 'textileSubmission'])
            ->latest()
            ->get();

        return Inertia::render('SortingHub/VerifikasiTekstil', [
            'formulirList' => $formulirList,
        ]);
    }

    // public function pendataan(): Response
    // {
    //     $dataTekstilList = DataTekstil::latest()->get();

    //     return Inertia::render('SortingHub/PendataanTekstil', [
    //         'dataTekstilList' => $dataTekstilList,
    //     ]);
    // }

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

        if ($formulir->textile_submission_id) {
            $submission = \App\Models\TextileSubmission::find($formulir->textile_submission_id);

            if ($submission) {
                $beratGrams = (int) round($request->berat_aktual * 1000);

                $category = \App\Models\TextileCategory::find($submission->textile_category_id);
                $pointsPerGram = $category?->points_per_gram ?? 1.0;

                $poinDidapat = (int) round($beratGrams * $pointsPerGram);

                $submission->update([
                    'status' => 'verified',
                    'actual_weight_grams' => $beratGrams,
                    'points_awarded' => $poinDidapat,
                    'points_earned' => $poinDidapat,
                ]);

                if ($submission->konsumen_id) {
                    \App\Models\ManagedAccount::where('id', $submission->konsumen_id)
                        ->increment('points_balance', $poinDidapat);
                }
            }
        }

        return redirect()->back()->with('success', 'Tekstil berhasil diverifikasi dan ditimbang.');
    }

    public function berikanPeringatan(Request $request, $id): RedirectResponse
    {
        $request->validate([
            'alasan_peringatan' => 'required|string|max:255',
        ]);

        $formulir = FormulirPendataanTekstil::findOrFail($id);

        PeringatanKonsumen::create([
            'formulir_id' => $formulir->id,
            'konsumen_id' => $formulir->konsumen_id,
            'sorting_hub_id' => Auth::id() ?? 1,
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

    /**z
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
