<?php

namespace Database\Seeders;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Models\ManagedAccount;
use App\Models\MaterialRequest;
use App\Models\TextileCategory;
use App\Models\TextileDelivery;
use App\Models\WarehouseMessage;
use App\Models\WarehouseTextile;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class MitraModuleSeeder extends Seeder
{
    public function run(): void
    {
        $mitra = ManagedAccount::firstOrCreate(
            ['email' => 'mitra@dauria.id'],
            [
                'account_code' => 'MTR-001',
                'name' => 'PT Sirkular Tekstil Nusantara',
                'phone' => '0812-3456-7890',
                'role' => UserRole::MITRA,
                'status' => AccountStatus::ACTIVE,
                'address' => 'Kawasan Industri Tekstil Kav. 14, Bandung',
                'password' => Hash::make('password'),
            ]
        );

        $catAtasan = TextileCategory::firstOrCreate(
            ['code' => 'KAT-ATASAN'],
            ['name' => 'Atasan & Kemeja', 'slug' => 'atasan-kemeja', 'material_type' => 'reusable', 'points_per_gram' => 1.5]
        );
        $catDenim = TextileCategory::firstOrCreate(
            ['code' => 'KAT-DENIM'],
            ['name' => 'Celana & Jaket Denim', 'slug' => 'celana-jaket-denim', 'material_type' => 'reusable', 'points_per_gram' => 2.0]
        );
        $catPerca = TextileCategory::firstOrCreate(
            ['code' => 'KAT-PERCA'],
            ['name' => 'Kain Perca & Serat Katun', 'slug' => 'kain-perca-katun', 'material_type' => 'recyclable', 'points_per_gram' => 1.0]
        );

        $stok1 = WarehouseTextile::updateOrCreate(
            ['textile_code' => 'TXT-2026-001'],
            [
                'textile_category_id' => $catAtasan->id,
                'material' => 'Katun Combed 30s',
                'grade' => 'A',
                'allocation_type' => 'reuse',
                'available_quantity' => 240,
                'available_weight_kg' => 62.50,
                'rack_location' => 'Rak A-02 (Zona Reuse)',
                'availability_status' => 'available',
                'description' => 'Kemeja dan kaos katun bersih siap kurasi thrift grade A tanpa sobekan.',
            ]
        );

        $stok2 = WarehouseTextile::updateOrCreate(
            ['textile_code' => 'TXT-2026-002'],
            [
                'textile_category_id' => $catPerca->id,
                'material' => 'Serat Katun & Linen Campuran',
                'grade' => 'B',
                'allocation_type' => 'recycle',
                'available_quantity' => 0,
                'available_weight_kg' => 450.00,
                'rack_location' => 'Zona Bal Daur Ulang B-04',
                'availability_status' => 'available',
                'description' => 'Tekstil terpilah bebas kancing logam, siap cacah benang daur ulang.',
            ]
        );

        WarehouseTextile::updateOrCreate(
            ['textile_code' => 'TXT-2026-003'],
            [
                'textile_category_id' => $catDenim->id,
                'material' => 'Denim Indigo 14oz',
                'grade' => 'A',
                'allocation_type' => 'reuse',
                'available_quantity' => 0,
                'available_weight_kg' => 0,
                'rack_location' => 'Rak A-05 (Menunggu Sortir Hub)',
                'availability_status' => 'out_of_stock',
                'description' => 'Jaket dan celana denim tebal grade A. Tersedia opsi reservasi.',
            ]
        );

        // Permintaan aktif dalam pengiriman
        $req1 = MaterialRequest::updateOrCreate(
            ['request_code' => 'REQ-2026-101'],
            [
                'partner_id' => $mitra->id,
                'warehouse_textile_id' => $stok1->id,
                'textile_category_id' => $catAtasan->id,
                'request_type' => 'reuse',
                'is_reservation' => false,
                'material_needed' => 'Katun Combed 30s',
                'requested_quantity' => 80,
                'requested_weight_kg' => 20.00,
                'needed_date' => now()->addDays(2)->toDateString(),
                'status' => 'in_transit',
                'notes' => 'Mohon dipisahkan berdasarkan ukuran M dan L jika memungkinkan.',
            ]
        );

        // Permintaan sedang diproses gudang
        MaterialRequest::updateOrCreate(
            ['request_code' => 'REQ-2026-102'],
            [
                'partner_id' => $mitra->id,
                'warehouse_textile_id' => $stok2->id,
                'textile_category_id' => $catPerca->id,
                'request_type' => 'recycle',
                'is_reservation' => false,
                'material_needed' => 'Serat Katun & Linen Campuran',
                'requested_quantity' => null,
                'requested_weight_kg' => 150.00,
                'needed_date' => now()->addDays(4)->toDateString(),
                'status' => 'processing',
                'notes' => 'Untuk bahan baku pemintalan benang siklus Q4.',
            ]
        );

        // Reservasi stok kosong
        MaterialRequest::updateOrCreate(
            ['request_code' => 'RSV-2026-014'],
            [
                'partner_id' => $mitra->id,
                'warehouse_textile_id' => null,
                'textile_category_id' => $catDenim->id,
                'request_type' => 'reuse',
                'is_reservation' => true,
                'material_needed' => 'Denim Indigo 14oz',
                'requested_quantity' => 50,
                'requested_weight_kg' => 35.00,
                'needed_date' => now()->addDays(10)->toDateString(),
                'status' => 'reserved',
                'notes' => 'Reservasi otomatis dialokasikan begitu batch sortir denim tiba.',
            ]
        );

        TextileDelivery::updateOrCreate(
            ['delivery_code' => 'SHP-2026-088'],
            [
                'material_request_id' => $req1->id,
                'partner_id' => $mitra->id,
                'courier_name' => 'Armada Logistik Dauria #04 (Budi Santoso)',
                'route_info' => 'Gudang Pusat Cibiru → Kawasan Industri Tekstil Bandung',
                'scheduled_at' => now()->subHours(3),
                'status' => 'received',
                'is_verified' => false,
            ]
        );

        WarehouseMessage::firstOrCreate(
            ['partner_id' => $mitra->id, 'message' => 'Halo Mitra, pengiriman REQ-2026-101 sebanyak 80 pcs katun sudah tiba di pos penerima. Silakan lakukan verifikasi fisik ya.'],
            [
                'material_request_id' => $req1->id,
                'sender_role' => 'warehouse',
                'sender_name' => 'Staf Gudang - Raka Pratama',
                'is_read' => false,
            ]
        );
    }
}
