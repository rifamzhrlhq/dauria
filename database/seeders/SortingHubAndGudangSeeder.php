<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\TextileSubmission;
use App\Models\TextileCategory;
use App\Models\FormulirPendataanTekstil;
use App\Models\PeringatanKonsumen;
use App\Models\DataTekstil;
use App\Models\FormulirPermintaanTekstil;
use App\Models\PengirimanTekstil;
use App\Models\FormulirPengaduan;
use App\Models\PesanKomunikasi;
use App\Models\ManagedAccount;

class SortingHubAndGudangSeeder extends Seeder
{
    /**
     * Run the database seeds for Sorting Hub and Staf Gudang modules.
     */
    public function run(): void
    {
        $konsumen = ManagedAccount::firstOrCreate(
            ['email' => 'konsumen@dauria.com'],
            [
                'account_code' => 'KON-002',
                'name' => 'Konsumen Test',
                'role' => 'konsumen',
                'phone' => '081234567890',
                'status' => 'active',
                'points_balance' => 0,
                'address' => 'Jl. Test No. 123, Bandung',
                'password' => bcrypt('password123'),
                'email_verified_at' => now(),
            ]
        );

        $hubUser = ManagedAccount::firstOrCreate(
            ['email' => 'hub@dauria.com'],
            [
                'account_code' => 'HUB-002',
                'name' => 'SH Rian Hidayat',
                'role' => 'sorting_hub',
                'phone' => '081298765432',
                'status' => 'active',
                'points_balance' => 0,
                'address' => 'Jl. Sorting Hub No. 45, Bandung',
                'password' => bcrypt('password123'),
                'email_verified_at' => now(),
            ]
        );

        $gudangUser = ManagedAccount::firstOrCreate(
            ['email' => 'gudang@dauria.com'],
            [
                'account_code' => 'GUD-002',
                'name' => 'Staf Gudang Budi',
                'role' => 'staf_gudang',
                'phone' => '081212345678',
                'status' => 'active',
                'points_balance' => 0,
                'address' => 'Jl. Gudang No. 78, Bandung',
                'password' => bcrypt('password123'),
                'email_verified_at' => now(),
            ]
        );

        $mitraUser = ManagedAccount::firstOrCreate(
            ['email' => 'mitra@dauria.com'],
            [
                'account_code' => 'MIT-002',
                'name' => 'Mitra Daur Ulang PT Tekstil',
                'role' => 'mitra',
                'phone' => '081276543210',
                'status' => 'active',
                'points_balance' => 0,
                'address' => 'Jl. Mitra No. 90, Bandung',
                'password' => bcrypt('password123'),
                'email_verified_at' => now(),
            ]
        );

        // Pastikan minimal ada 1 kategori tekstil untuk foreign key textile_submissions
        $categoryId = TextileCategory::query()->value('id');
        if (! $categoryId) {
            $category = TextileCategory::create([
                'name' => 'Katun',
                'description' => 'Pakaian dan kain berbahan dasar katun.',
            ]);
            $categoryId = $category->id;
        }

        // 1. Sample Textile Submissions dari Konsumen
        $sub1 = TextileSubmission::firstOrCreate(
            ['submission_code' => 'FORM-SH-001'],
            [
                'konsumen_id' => $konsumen->id,
                'textile_category_id' => $categoryId,
                'delivery_method' => 'self_dropoff',
                'estimated_weight_grams' => 12500, // 12.50 kg
                'actual_weight_grams' => 12000,    // 12.00 kg
                'pickup_address' => $konsumen->address,
                'status' => 'verified',
                'notes' => 'Pakaian katun bekas kondisi layak hasil verifikasi fisik',
            ]
        );

        $sub2 = TextileSubmission::firstOrCreate(
            ['submission_code' => 'FORM-SH-002'],
            [
                'konsumen_id' => $konsumen->id,
                'textile_category_id' => $categoryId,
                'delivery_method' => 'pickup',
                'estimated_weight_grams' => 8000,  // 8.00 kg
                'actual_weight_grams' => 4000,     // 4.00 kg
                'pickup_address' => $konsumen->address,
                'status' => 'pending',
                'notes' => 'Estimasi berat tidak sesuai dengan hasil timbangan',
            ]
        );

        $sub3 = TextileSubmission::firstOrCreate(
            ['submission_code' => 'FORM-SH-003'],
            [
                'konsumen_id' => $konsumen->id,
                'textile_category_id' => $categoryId,
                'delivery_method' => 'self_dropoff',
                'estimated_weight_grams' => 15000, // 15.00 kg
                'actual_weight_grams' => 14800,    // 14.80 kg
                'pickup_address' => $konsumen->address,
                'status' => 'verified',
                'notes' => 'Tekstil denim teruji siap didata',
            ]
        );

        // 2. Sample Formulir Pendataan Tekstil yang merujuk ke TextileSubmission
        $form1 = FormulirPendataanTekstil::firstOrCreate(
            ['textile_submission_id' => $sub1->id],
            [
                'konsumen_id' => $sub1->konsumen_id,
                'kode_formulir' => $sub1->submission_code,
                'estimasi_berat' => $sub1->estimated_weight_grams / 1000,
                'berat_aktual' => $sub1->actual_weight_grams / 1000,
                'metode_pengiriman' => $sub1->delivery_method,
                'status_verifikasi' => 'diverifikasi',
                'status_transaksi' => 'selesai',
                'catatan_tambahan' => $sub1->notes,
            ]
        );

        $form2 = FormulirPendataanTekstil::firstOrCreate(
            ['textile_submission_id' => $sub2->id],
            [
                'konsumen_id' => $sub2->konsumen_id,
                'kode_formulir' => $sub2->submission_code,
                'estimasi_berat' => $sub2->estimated_weight_grams / 1000,
                'berat_aktual' => $sub2->actual_weight_grams / 1000,
                'metode_pengiriman' => $sub2->delivery_method,
                'status_verifikasi' => 'peringatan',
                'status_transaksi' => 'dalam_proses',
                'catatan_tambahan' => $sub2->notes,
            ]
        );

        $form3 = FormulirPendataanTekstil::firstOrCreate(
            ['textile_submission_id' => $sub3->id],
            [
                'konsumen_id' => $sub3->konsumen_id,
                'kode_formulir' => $sub3->submission_code,
                'estimasi_berat' => $sub3->estimated_weight_grams / 1000,
                'berat_aktual' => $sub3->actual_weight_grams / 1000,
                'metode_pengiriman' => $sub3->delivery_method,
                'status_verifikasi' => 'diverifikasi',
                'status_transaksi' => 'selesai',
                'catatan_tambahan' => $sub3->notes,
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
