<?php

namespace Database\Seeders;

use App\Enums\AccountStatus;
use App\Enums\DeliveryMethod;
use App\Enums\RedemptionStatus;
use App\Enums\SubmissionStatus;
use App\Enums\UserRole;
use App\Models\ManagedAccount;
use App\Models\SortingHub;
use App\Models\TextileCategory;
use App\Models\TextileSubmission;
use App\Models\Voucher;
use App\Models\VoucherRedemption;
use Illuminate\Database\Seeder;

class KonsumenModuleSeeder extends Seeder
{
    public function run(): void
    {
        $hubs = [
            [
                'code' => 'HUB-BDG-01',
                'name' => 'Dauria Sorting Hub Cileunyi',
                'address' => 'Jl. Raya Percobaan No. 45, Cileunyi Wetan, Kab. Bandung',
                'city' => 'Kabupaten Bandung',
                'operating_hours' => '08:00 - 17:00 WIB (Senin - Sabtu)',
                'phone' => '0812-3456-7801',
                'latitude' => -6.9389120,
                'longitude' => 107.7521450,
                'is_active' => true,
            ],
            [
                'code' => 'HUB-BDG-02',
                'name' => 'Dauria Sorting Hub Gedebage',
                'address' => 'Jl. Soekarno Hatta No. 720, Cimenerang, Kec. Gedebage',
                'city' => 'Kota Bandung',
                'operating_hours' => '08:00 - 18:00 WIB (Setiap Hari)',
                'phone' => '0812-3456-7802',
                'latitude' => -6.9502310,
                'longitude' => 107.6974120,
                'is_active' => true,
            ],
            [
                'code' => 'HUB-CMH-01',
                'name' => 'Dauria Sorting Hub Cimahi Tengah',
                'address' => 'Jl. Jend. H. Amir Machmud No. 310, Cigugur Tengah',
                'city' => 'Kota Cimahi',
                'operating_hours' => '08:30 - 16:30 WIB (Senin - Sabtu)',
                'phone' => '0812-3456-7803',
                'latitude' => -6.8841200,
                'longitude' => 107.5413200,
                'is_active' => true,
            ],
        ];

        foreach ($hubs as $hubData) {
            SortingHub::updateOrCreate(['code' => $hubData['code']], $hubData);
        }

        $consumer = ManagedAccount::updateOrCreate(
            ['email' => 'konsumen@dauria.id'],
            [
                'account_code' => 'ACC-KSN-001',
                'name' => 'Nadia Putri',
                'role' => UserRole::KONSUMEN,
                'status' => AccountStatus::ACTIVE,
                'points_balance' => 1450,
            ]
        );

        $firstCategory = TextileCategory::first();
        $secondCategory = TextileCategory::skip(1)->first() ?? $firstCategory;
        $firstHub = SortingHub::first();

        if ($firstCategory && $firstHub && TextileSubmission::where('consumer_id', $consumer->id)->count() === 0) {
            TextileSubmission::create([
                'consumer_id' => $consumer->id,
                'textile_category_id' => $firstCategory->id,
                'sorting_hub_id' => $firstHub->id,
                'delivery_method' => DeliveryMethod::PICKUP,
                'estimated_weight_grams' => 4500,
                'pickup_address' => 'Komplek Permata Biru Blok C-12, Cinunuk, Cileunyi',
                'status' => SubmissionStatus::COURIER_ASSIGNED,
                'notes' => '2 kantong besar pakaian katun layak daur ulang',
            ]);

            TextileSubmission::create([
                'consumer_id' => $consumer->id,
                'textile_category_id' => $secondCategory->id,
                'sorting_hub_id' => $firstHub->id,
                'delivery_method' => DeliveryMethod::SELF_DROPOFF,
                'estimated_weight_grams' => 3000,
                'actual_weight_grams' => 3200,
                'status' => SubmissionStatus::VERIFIED,
                'points_earned' => 960,
                'notes' => 'Diantar langsung ke lokasi hub',
            ]);
        }

        $firstVoucher = Voucher::where('is_active', true)->first();
        if ($firstVoucher && VoucherRedemption::where('consumer_id', $consumer->id)->count() === 0) {
            VoucherRedemption::create([
                'redemption_code' => VoucherRedemption::generateUniqueCode(),
                'consumer_id' => $consumer->id,
                'voucher_id' => $firstVoucher->id,
                'points_spent' => $firstVoucher->points_required,
                'status' => RedemptionStatus::ACTIVE,
                'redeemed_at' => now()->subDays(2),
            ]);
        }
    }
}