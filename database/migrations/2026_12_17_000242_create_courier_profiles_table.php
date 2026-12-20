<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('courier_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('managed_account_id')->unique()->constrained('managed_accounts')->cascadeOnDelete();
            $table->string('work_area', 100)->nullable();
            $table->string('availability', 20)->default('offline'); // available | busy | offline
            $table->string('vehicle_plate', 20)->nullable();
            $table->string('vehicle_type', 50)->nullable();
            $table->decimal('max_capacity_kg', 8, 2)->nullable();
            $table->decimal('rating', 3, 2)->default(0);
            $table->unsignedInteger('total_completed')->default(0);
            $table->decimal('last_latitude', 10, 7)->nullable();
            $table->decimal('last_longitude', 10, 7)->nullable();
            $table->timestamp('last_location_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('courier_profiles');
    }
};
