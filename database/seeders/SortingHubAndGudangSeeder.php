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
    /**
     * Seed the database for Sorting Hub and Staf Gudang modules.
     */
    public function run(): void
    {
        // 1. Akun Pengguna Pengujian
        $konsumen = User::firstOrCreate(
            ['email' => 'konsumen@dauria.com'],
            [
                'name' => 'Konsumen Test',
                'password' => bcrypt('password123'),
                'email_verified_at' => now(),
            ]
        );

        $hubUser = User::firstOrCreate(
            ['email' => 'hub@dauria.com'],
            [
                'name' => 'SH Rian Hidayat',
                'password' => bcrypt('password123'),
                'email_verified_at' => now(),
            ]
        );

        $gudangUser = User::firstOrCreate(
            ['email' => 'gudang@dauria.com'],
            [
                'name' => 'Staf Gudang Budi',
                'password' => bcrypt('password123'),
                'email_verified_at' => now(),
            ]
        );

        $mitraUser = User::firstOrCreate(
            ['email' => 'mitra@dauria.com'],
            [
                'name' => 'Mitra Daur Ulang PT Tekstil',
                'password' => bcrypt('password123'),
                'email_verified_at' => now(),
            ]
        );

        // 2. Data Sample Pendataan Tekstil (Sorting Hub)
        $form1 = FormulirPendataanTekstil::firstOrCreate(
            ['kode_formulir' => 'FORM-SH-001'],
            [
                'konsumen_id' => $konsumen->id,
                'estimasi_berat' => 12.50,
                'berat_aktual' => 12.00,
                'metode_pengiriman' => 'pengiriman_mandiri',
                'status_verifikasi' => 'pending',
                'status_transaksi' => 'menunggu_kedatangan',
                'catatan_tambahan' => 'Pakaian katun bekas kondisi layak',
            ]
        );

        $form2 = FormulirPendataanTekstil::firstOrCreate(
            ['kode_formulir' => 'FORM-SH-002'],
            [
                'konsumen_id' => $konsumen->id,
                'estimasi_berat' => 8.00,
                'berat_aktual' => 4.00,
                'metode_pengiriman' => 'pickup_kurir',
                'status_verifikasi' => 'peringatan',
                'status_transaksi' => 'dalam_proses',
                'catatan_tambahan' => 'Estimasi berat tidak sesuai dengan hasil timbangan',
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

        // 3. Data Sample Stok Inventaris Gudang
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

        // 4. Data Sample Permintaan Mitra
        FormulirPermintaanTekstil::firstOrCreate(
            ['kode_permintaan' => 'REQ-MTR-101'],
            [
                'mitra_id' => $mitraUser->id,
                'kategori_material' => 'Katun',
                'peruntukan' => 'reuse',
                'jumlah_kebutuhan_kg' => 20.00,
                'status_permintaan' => 'submitted',
                'catatan_mitra' => 'Kebutuhan bahan pakaian upcycle',
            ]
        );
    }
}
