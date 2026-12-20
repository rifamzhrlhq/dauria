<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\FormulirPendataanTekstil;
use App\Models\PeringatanKonsumen;
use App\Models\DataTekstil;
use App\Models\FormulirPermintaanTekstil;

class SortingHubAndGudangSeeder extends Seeder
{
    public function run(): void
    {
        $konsumen = User::firstOrCreate(
            ['email' => 'konsumen@dauria.com'],
            [
                'name' => 'Konsumen Test',
                'password' => 'password123',
                'email_verified_at' => now(),
            ]
        );

        $hubUser = User::firstOrCreate(
            ['email' => 'hub@dauria.com'],
            [
                'name' => 'SH Rian Hidayat',
                'password' => 'password123',
                'email_verified_at' => now(),
            ]
        );

        $gudangUser = User::firstOrCreate(
            ['email' => 'gudang@dauria.com'],
            [
                'name' => 'Staf Gudang Budi',
                'password' => 'password123',
                'email_verified_at' => now(),
            ]
        );

        // Verified Form 1 (Ready for Input Data)
        FormulirPendataanTekstil::firstOrCreate(
            ['kode_formulir' => 'FORM-SH-001'],
            [
                'konsumen_id' => $konsumen->id,
                'estimasi_berat' => 12.50,
                'berat_aktual' => 12.00,
                'metode_pengiriman' => 'pengiriman_mandiri',
                'status_verifikasi' => 'diverifikasi',
                'status_transaksi' => 'selesai',
                'catatan_tambahan' => 'Pakaian katun bekas terverifikasi layak.',
            ]
        );

        // Warning Form 2
        $form2 = FormulirPendataanTekstil::firstOrCreate(
            ['kode_formulir' => 'FORM-SH-002'],
            [
                'konsumen_id' => $konsumen->id,
                'estimasi_berat' => 8.00,
                'berat_aktual' => 4.00,
                'metode_pengiriman' => 'pickup_kurir',
                'status_verifikasi' => 'peringatan',
                'status_transaksi' => 'dalam_proses',
                'catatan_tambahan' => 'Estimasi berat tidak sesuai dengan timbangan.',
            ]
        );

        PeringatanKonsumen::firstOrCreate(
            ['formulir_id' => $form2->id],
            [
                'konsumen_id' => $konsumen->id,
                'sorting_hub_id' => $hubUser->id,
                'alasan_peringatan' => 'Estimasi berat (8kg) berbeda signifikan dengan berat aktual (4kg).',
                'is_active' => true,
            ]
        );

        // Verified Form 3 (Ready for Input Data)
        FormulirPendataanTekstil::firstOrCreate(
            ['kode_formulir' => 'FORM-SH-003'],
            [
                'konsumen_id' => $konsumen->id,
                'estimasi_berat' => 15.00,
                'berat_aktual' => 15.20,
                'metode_pengiriman' => 'pengiriman_mandiri',
                'status_verifikasi' => 'diverifikasi',
                'status_transaksi' => 'selesai',
                'catatan_tambahan' => 'Bahan denim tebal kondisi utuh.',
            ]
        );

        // Inventory Stock
        DataTekstil::firstOrCreate(
            ['kode_batch' => 'BATCH-KTN-001'],
            [
                'kategori_material' => 'Katun',
                'tipe_tekstil' => 'Kaos & Kemeja',
                'peruntukan' => 'reuse',
                'grade_kualitas' => 'Grade A',
                'berat_bersih' => 25.50,
                'jumlah_item' => 50,
                'lokasi_rak_gudang' => 'Rak A-01',
                'status_stok' => 'tersedia',
                'keterangan' => 'Hasil penyortiran grade A siap reuse',
            ]
        );
    }
}
