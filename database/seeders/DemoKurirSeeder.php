<?php

namespace Database\Seeders;

use App\Enums\AccountStatus;
use App\Enums\DeliveryMethod;
use App\Enums\SubmissionStatus;
use App\Enums\UserRole;
use App\Models\ManagedAccount;
use App\Models\TextileCategory;
use App\Models\TextileSubmission;
use App\Services\PickupAssignmentService;
use Illuminate\Database\Seeder;

class DemoKurirSeeder extends Seeder
{
    public function run(PickupAssignmentService $assigner): void
    {
        $category = TextileCategory::first();
        if (! $category) {
            $this->command->error('Belum ada TextileCategory. Isi master data kategori dulu.');
            return;
        }

        $courier = ManagedAccount::firstOrCreate(
            ['email' => 'kurir@dauria.test'],
            [
                'name' => 'Budi Santoso',
                'phone' => '081200000001',
                'password' => 'password',
                'role' => UserRole::KURIR,
                'status' => AccountStatus::ACTIVE,
                'email_verified_at' => now(),
            ],
        );

        $courier->courierProfile()->updateOrCreate([], [
            'availability' => 'available',
            'max_capacity_kg' => 50,
            'last_latitude' => -6.93974,
            'last_longitude' => 107.72489,
            'last_location_at' => now(),
        ]);

        $consumer = ManagedAccount::firstOrCreate(
            ['email' => 'konsumen.demo@dauria.test'],
            [
                'name' => 'Siti Rahma',
                'phone' => '081200000002',
                'password' => 'password',
                'role' => UserRole::CONSUMER,
                'status' => AccountStatus::ACTIVE,
                'email_verified_at' => now(),
            ],
        );

        $spots = [
            ['Jl. Raya Cinunuk No.160, Cinunuk, Kec. Cileunyi, Kabupaten Bandung, Jawa Barat 40624, ...', -6.937410750481993, 107.73092384070233, 4000, 9, '...'],
            ['Jl. Cikini Raya No. 8, ...', -6.1890, 106.8380, 3500, 9, null],
            ['Jl. Salemba Raya No. 21, ...', -6.1960, 106.8500, 5200, 13, '...'],
        ];

        foreach ($spots as [$address, $lat, $lng, $grams, $hour, $notes]) {
            $submission = TextileSubmission::create([
                'consumer_id' => $consumer->id,
                'textile_category_id' => $category->id,
                'delivery_method' => DeliveryMethod::PICKUP,
                'estimated_weight_grams' => $grams,
                'pickup_address' => $address,
                'pickup_latitude' => $lat,
                'pickup_longitude' => $lng,
                'pickup_schedule' => now()->setTime($hour, 0),
                'status' => SubmissionStatus::PENDING,
                'notes' => $notes,
            ]);

            $assigner->assign($submission);
        }

        $this->command->info('Login kurir: kurir@dauria.test / password');
    }
}