<?php

namespace Database\Seeders;

use App\Models\SystemParameter;
use App\Models\ManagedAccount;
use App\Models\CirculationAnalyticsLog;
use App\Models\BugReport;
use App\Models\TextileCategory;
use App\Models\Voucher;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;
    public function run(): void
    {
        $this->call([ 
            SortingHubAndGudangSeeder::class, 
        ]);


        // SystemParameter::insert([
        //     [
        //         'key' => 'min_pickup_weight_grams',
        //         'label' => 'Berat Minimum Penjemputan Gratis (gram)',
        //         'value' => '3000',
        //         'data_type' => 'integer',
        //         'description' => 'Batas minimal berat estimasi agar konsumen mendapat layanan pickup kurir gratis.',
        //         'created_at' => now(),
        //         'updated_at' => now(),
        //     ],
        //     [
        //         'key' => 'default_point_ratio',
        //         'label' => 'Rasio Dasar Poin per Gram',
        //         'value' => '1.00',
        //         'data_type' => 'decimal',
        //         'description' => 'Nilai konversi poin default untuk setiap 1 gram tekstil yang lolos verifikasi sorting hub.',
        //         'created_at' => now(),
        //         'updated_at' => now()
        //     ],
        // ]);

        // $katun = TextileCategory::create([
        //     'code' => 'KAT-01',
        //     'name' => 'Katun / Kaos Harian',
        //     'slug' => 'katun-kaos-harian',
        //     'material_type' => 'reusable',
        //     'points_per_gram' => '1.20',
        //     'description' => 'Pakaian berbahan dasar katun lembut yang layak pakai atau didaur ulang.',
        //     'is_active' => true
        // ]);

        // $denim = TextileCategory::create([
        //     'code' => 'DNM-01',
        //     'name' => 'Denim / Jeans',
        //     'slug' => 'denim-jeans',
        //     'material_type' => 'recyclable',
        //     'points_per_gram' => '1.50',
        //     'description' => 'Celana atau jaket denim tebal untuk kebutuhan upcycle kerajinan.',
        //     'is_active' => true
        // ]);

        // $polyester = TextileCategory::create([
        //     'code' => 'PLY-01',
        //     'name' => 'Polyester / Sintetis',
        //     'slug' => 'polyester-sintetis',
        //     'material_type' => 'recyclable',
        //     'points_per_gram' => '0.80',
        //     'description' => 'Bahan kain sintetis untuk diolah menjadi serat benang industri.',
        //     'is_active' => true
        // ]);

        // $linen = TextileCategory::create([
        //     'code' => 'LIN-01',
        //     'name' => 'Linen & Serat Alam',
        //     'slug' => 'linen-serat-alam',
        //     'material_type' => 'reusable',
        //     'points_per_gram' => '1.35',
        //     'description' => 'kain berbahan serat alami premium untuk koleksi reuse/upcycle.',
        //     'is_active' => true
        // ]);

        // $defaultPassword = Hash::make('password123');
        // $hasPasswordCol = Schema::hasColumn('managed_accounts', 'password');
        // $account = [
        //     ['account_code' => 'ADM-001', 'name' => 'Admin Dauria', 'phone' => '081200000001', 'email' => 'admin@dauria.id', 'role' => 'admin', 'status' => 'active', 'address' => 'Kantor Pusat Dauria, Bandung', 'points_balance' => 0],
        //     ['account_code' => 'USR-001', 'name' => 'Aloudya Fathya', 'phone' => '081234567801', 'email' => 'aloudya@dauria.id', 'role' => 'consumer', 'status' => 'active', 'address' => 'Cibiru, Bandung', 'points_balance' => 4500],
        //     ['account_code' => 'USR-002', 'name' => 'Muhammad Hasan', 'phone' => '081234567802', 'email' => 'hasan@dauria.id', 'role' => 'consumer', 'status' => 'active', 'address' => 'Antapani, Bandung', 'points_balance' => 12800],
        //     ['account_code' => 'USR-003', 'name' => 'Rifa Mazharul', 'email' => 'rifa@dauria.id', 'phone' => '081234567803', 'role' => 'consumer', 'status' => 'suspended', 'suspended_reason' => 'Pengiriman paket fiktif berulang kali', 'address' => 'Buahbatu, Bandung', 'points_balance' => 200],
        //     ['account_code' => 'USR-004', 'name' => 'Tiara Syahla', 'email' => 'tiara@dauria.id', 'phone' => '081234567804', 'role' => 'consumer', 'status' => 'active', 'address' => 'Dago, Bandung', 'points_balance' => 7600],
        //     ['account_code' => 'KUR-001', 'name' => 'Budi Santoso', 'email' => 'budi.kurir@dauria.id', 'phone' => '081234567805', 'role' => 'courier', 'status' => 'active', 'address' => 'Armada Bandung Timur', 'points_balance' => 0],
        //     ['account_code' => 'KUR-002', 'name' => 'Dedi Kurniawan', 'email' => 'dedi.kurir@dauria.id', 'phone' => '081234567806', 'role' => 'courier', 'status' => 'active', 'address' => 'Armada Bandung Kota', 'points_balance' => 0],
        //     ['account_code' => 'HUB-001', 'name' => 'Siti Aminah', 'email' => 'siti.hub@dauria.id', 'phone' => '081234567807', 'role' => 'sorting_hub', 'status' => 'active', 'address' => 'Sorting Hub Gedebage', 'points_balance' => 0],
        //     ['account_code' => 'GDG-001', 'name' => 'Andi Pratama', 'email' => 'andi.gudang@dauria.id', 'phone' => '081234567808', 'role' => 'warehouse', 'status' => 'active', 'address' => 'Gudang Pusat Soekarno-Hatta', 'points_balance' => 0],
        //     ['account_code' => 'MTR-001', 'name' => 'PT Eco Tekstil Nusantara', 'email' => 'mitra@ecotekstil.co.id', 'phone' => '0227501122', 'role' => 'partner', 'status' => 'active', 'address' => 'Kawasan Industri Rancaekek', 'points_balance' => 0],
        //     ['account_code' => 'MTR-002', 'name' => 'Studio Upcycle Kreasi', 'email' => 'halo@upcyclekreasi.id', 'phone' => '0228765432', 'role' => 'partner', 'status' => 'active', 'address' => 'Setiabudi, Bandung', 'points_balance' => 0],
        // ];

        // foreach ($account as $acc) {
        //     if ($hasPasswordCol) {
        //         $acc['password'] = $defaultPassword;
        //     }
        //     ManagedAccount::create($acc);
        // }

        // if (Schema::hasTable('users')) {
        //     $userPayload = [
        //         'name' => 'Admin Dauria',
        //         'password' => $defaultPassword,
        //     ];
        //     if (Schema::hasColumn('users', 'role')) {
        //         $userPayload['role'] = 'admin';
        //     }

        //     User::updateOrCreate(
        //         ['email' => 'admin@dauria.id'],
        //         $userPayload
        //     );

        //     // Akun konsumen default untuk testing login konsumen
        //     $consumerPayload = [
        //         'name' => 'Aloudya Fathya',
        //         'password' => $defaultPassword,
        //     ];
        //     if (Schema::hasColumn('users', 'role')) {
        //         $consumerPayload['role'] = 'consumer';
        //     }

        //     User::updateOrCreate(
        //         ['email' => 'aloudya@dauria.id'],
        //         $consumerPayload
        //     );
        // }

        // Voucher::insert([
        //     [
        //         'code' => 'VCR-KOPI-20',
        //         'title' => 'Diskon 20% Kopi Kenangan',
        //         'partner_name' => 'Kopi Kenangan',
        //         'description' => 'Potongan langsung 20% untuk pembelian minuman ukuran reguler.',
        //         'points_required' => 2500,
        //         'stock_quota' => 100,
        //         'redeemed_count' => 34,
        //         'valid_from' => now()->subDays(5),
        //         'valid_until' => now()->addMonths(2),
        //         'is_active' => true,
        //         'created_at' => now(),
        //         'updated_at' => now(),
        //     ],
        //     [
        //         'code' => 'VCR-ECOBAG-5K',
        //         'title' => 'Gratis Totebag Daur Ulang Dauria',
        //         'partner_name' => 'Dauria Merch',
        //         'description' => 'Tukarkan poin dengan totebag kanvas eksklusif hasil upcycle.',
        //         'points_required' => 5000,
        //         'stock_quota' => 50,
        //         'redeemed_count' => 18,
        //         'valid_from' => now()->subDays(10),
        //         'valid_until' => now()->addMonths(3),
        //         'is_active' => true,
        //         'created_at' => now(),
        //         'updated_at' => now(),
        //     ],
        //     [
        //         'code' => 'VCR-EWALLET-10K',
        //         'title' => 'Saldo E-Wallet Rp 10.000',
        //         'partner_name' => 'GoPay / OVO',
        //         'description' => 'Voucher saldo digital senilai Rp 10.000 ke nomor terdaftar.',
        //         'points_required' => 10000,
        //         'stock_quota' => 200,
        //         'redeemed_count' => 89,
        //         'valid_from' => now()->subDays(1),
        //         'valid_until' => now()->addMonths(1),
        //         'is_active' => true,
        //         'created_at' => now(),
        //         'updated_at' => now(),
        //     ],
        // ]);

        // BugReport::insert([
        //     [
        //         'ticket_code' => 'BUG-2026-001',
        //         'reporter_id' => 1,
        //         'reporter_role' => 'consumer',
        //         'title' => 'Peta rute Sorting Hub lambat dimuat di halaman penyaluran',
        //         'description' => 'Saat memilih opsi antar mandiri, peta butuh waktu lebih dari 10 detik untuk muncul.',
        //         'severity' => 'medium',
        //         'status' => 'in_progress',
        //         'admin_notes' => 'Sedang dicek kuota API Google Maps.',
        //         'created_at' => now()->subDays(2),
        //         'updated_at' => now(),
        //     ],
        //     [
        //         'ticket_code' => 'BUG-2026-002',
        //         'reporter_id' => 5,
        //         'reporter_role' => 'courier',
        //         'title' => 'Tombol konfirmasi pickup tidak merespons saat sinyal lemah',
        //         'description' => 'Status penjemputan tidak berubah setelah ditekan di area basement.',
        //         'severity' => 'high',
        //         'status' => 'open',
        //         'admin_notes' => null,
        //         'created_at' => now()->subDay(),
        //         'updated_at' => now(),
        //     ],
        //     [
        //         'ticket_code' => 'BUG-2026-003',
        //         'reporter_id' => 9,
        //         'reporter_role' => 'partner',
        //         'title' => 'Format tanggal pada unduhan manifest distribusi terpotong',
        //         'description' => 'Kolom tahun pada tabel manifest mitra terpotong saat dicetak.',
        //         'severity' => 'low',
        //         'status' => 'resolved',
        //         'admin_notes' => 'Perbaikan CSS tabel cetak sudah dirilis.',
        //         'created_at' => now()->subDays(4),
        //         'updated_at' => now(),
        //     ],
        // ]);

        // $categories = [$katun->id, $denim->id, $polyester->id, $linen->id];
        // for ($i = 6; $i >= 0; $i--) {
        //     $date = Carbon::today()->subDays($i)->toDateString();
        //     foreach ($categories as $catId) {
        //         $collected = rand(15000, 45000); // 15 kg - 45 kg per kategori per hari
        //         $sorted = (int) ($collected * 0.92);
        //         $distributed = (int) ($sorted * 0.85);

        //         CirculationAnalyticsLog::create([
        //             'record_date' => $date,
        //             'textile_category_id' => $catId,
        //             'collected_weight_grams' => $collected,
        //             'sorted_weight_grams' => $sorted,
        //             'distributed_weight_grams' => $distributed,
        //             'total_points_issued' => $sorted,
        //         ]);
        //     }
        // }
    }
}
