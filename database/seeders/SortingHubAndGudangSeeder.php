<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\FormulirPendataanTekstil;
use App\Models\PeringatanKonsumen;
use App\Models\DataTekstil;
use App\Models\FormulirPermintaanTekstil;
use App\Models\PengirimanTekstil;
use App\Models\FormulirPengaduan;
use App\Models\PesanKomunikasi;

class SortingHubAndGudangSeeder extends Seeder
{
    /**
     * Run the database seeds for Sorting Hub and Staf Gudang modules.
     */
    public function run(): void
    {
        // 1. Akun Pengguna Pengujian (Konsumen, Sorting Hub, Staf Gudang, Mitra)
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

        // 2. Sample Data Formulir Pendataan Tekstil (Sorting Hub)
        $form1 = FormulirPendataanTekstil::firstOrCreate(
            ['kode_formulir' => 'FORM-SH-001'],
            [
                'konsumen_id' => $konsumen->id,
                'estimasi_berat' => 12.50,
                'berat_aktual' => 12.00,
                'metode_pengiriman' => 'pengiriman_mandiri',
                'status_verifikasi' => 'diverifikasi',
                'status_transaksi' => 'selesai',
                'catatan_tambahan' => 'Pakaian katun bekas kondisi layak hasil verifikasi fisik',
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

        $form3 = FormulirPendataanTekstil::firstOrCreate(
            ['kode_formulir' => 'FORM-SH-003'],
            [
                'konsumen_id' => $konsumen->id,
                'estimasi_berat' => 15.00,
                'berat_aktual' => 14.80,
                'metode_pengiriman' => 'pengiriman_mandiri',
                'status_verifikasi' => 'diverifikasi',
                'status_transaksi' => 'selesai',
                'catatan_tambahan' => 'Tekstil denim teruji siap didata',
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

        // 3. Sample Data Tekstil Inventory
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

        DataTekstil::firstOrCreate(
            ['kode_batch' => 'BATCH-DNM-002'],
            [
                'kategori_material' => 'Denim',
                'tipe_tekstil' => 'Celana Jeans',
                'peruntukan' => 'recycle',
                'grade_kualitas' => 'Grade C',
                'berat_bersih' => 40.00,
                'jumlah_item' => 30,
                'lokasi_rak_gudang' => 'Rak B-03',
                'status_stok' => 'tersedia',
                'keterangan' => 'Siap dikirim ke mitra recycle',
            ]
        );

        DataTekstil::firstOrCreate(
            ['kode_batch' => 'BATCH-PLY-003'],
            [
                'kategori_material' => 'Polyester',
                'tipe_tekstil' => 'Jaket Olahraga',
                'peruntukan' => 'reuse',
                'grade_kualitas' => 'Grade B',
                'berat_bersih' => 15.00,
                'jumlah_item' => 20,
                'lokasi_rak_gudang' => 'Rak C-02',
                'status_stok' => 'tersedia',
                'keterangan' => 'Stok jaket polyester sintetis',
            ]
        );

        DataTekstil::firstOrCreate(
            ['kode_batch' => 'BATCH-KTN-004'],
            [
                'kategori_material' => 'Katun',
                'tipe_tekstil' => 'Kain Lembaran',
                'peruntukan' => 'reuse',
                'grade_kualitas' => 'Grade A',
                'berat_bersih' => 60.00,
                'jumlah_item' => 100,
                'lokasi_rak_gudang' => 'Rak A-02',
                'status_stok' => 'dialokasikan',
                'keterangan' => 'Dialokasikan untuk permintaan PT Tekstil',
            ]
        );

        // 4. Sample Permintaan Tekstil
        $req1 = FormulirPermintaanTekstil::firstOrCreate(
            ['kode_permintaan' => 'REQ-MTR-101'],
            [
                'mitra_id' => $mitraUser->id,
                'kategori_material' => 'Katun',
                'peruntukan' => 'reuse',
                'jumlah_kebutuhan_kg' => 20.00,
                'status_permintaan' => 'submitted',
                'catatan_mitra' => 'Kebutuhan bahan pakaian upcycle katun',
            ]
        );

        $req2 = FormulirPermintaanTekstil::firstOrCreate(
            ['kode_permintaan' => 'REQ-MTR-102'],
            [
                'mitra_id' => $mitraUser->id,
                'kategori_material' => 'Denim',
                'peruntukan' => 'recycle',
                'jumlah_kebutuhan_kg' => 35.00,
                'status_permintaan' => 'processing',
                'catatan_mitra' => 'Pasokan daur ulang bahan jeans denim',
            ]
        );

        // 5. Sample Pengiriman Tekstil
        $shipment = PengirimanTekstil::firstOrCreate(
            ['kode_pengiriman' => 'SHIP-882910'],
            [
                'permintaan_id' => $req2->id,
                'staf_gudang_id' => $gudangUser->id,
                'jadwal_pengiriman' => now()->addDay(),
                'rute_tujuan' => 'Fasilitas Mitra PT Tekstil Daur Ulang, Kawasan Industri Rancaekek',
                'status_pengiriman' => 'dijadwalkan',
                'catatan_logistik' => 'Armada truk box disiapkan untuk pengantaran.',
            ]
        );

        // 6. Sample Form Pengaduan Mitra
        FormulirPengaduan::firstOrCreate(
            ['pengiriman_id' => $shipment->id],
            [
                'mitra_id' => $mitraUser->id,
                'kategori_masalah' => 'Jumlah Tidak Sesuai',
                'deskripsi_masalah' => 'Hasil timbangan penerimaan di fasilitas kami menunjukkan total berat denim 30kg (kurang 5kg dari manifest).',
                'hasil_verifikasi' => 'pending',
                'alasan_penolakan' => null,
            ]
        );

        // 7. Sample Pesan Komunikasi
        PesanKomunikasi::create([
            'sender_id' => $mitraUser->id,
            'receiver_id' => $gudangUser->id,
            'permintaan_id' => $req1->id,
            'pesan' => 'Halo Staf Gudang, mohon mengonfirmasi ketersediaan bahan Katun 100% untuk formulir REQ-MTR-101.',
            'created_at' => now()->subHours(3),
        ]);

        // Pesan 2: Balasan dari Staf Gudang ke Mitra
        PesanKomunikasi::create([
            'sender_id' => $gudangUser->id,
            'receiver_id' => $mitraUser->id,
            'permintaan_id' => $req1->id,
            'pesan' => 'Halo PT Daur Ulang Tekstil, stok Katun 100% (BATCH-8F29A10X) sejumlah 120.5 kg sudah tersedia di Rak A1-04 dan siap dialokasikan.',
            'created_at' => now()->subHours(2),
        ]);

        // Pesan 3: Balasan lanjutan dari Mitra ke Staf Gudang
        PesanKomunikasi::create([
            'sender_id' => $mitraUser->id,
            'receiver_id' => $gudangUser->id,
            'permintaan_id' => $req1->id,
            'pesan' => 'Baik, terima kasih atas konfirmasinya. Mohon dijadwalkan pengiriman untuk esok hari.',
            'created_at' => now()->subHours(1),
        ]);
    }
}
