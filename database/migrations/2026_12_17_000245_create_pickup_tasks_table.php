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
        Schema::create('pickup_tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('textile_submission_id')->constrained('textile_submissions')->cascadeOnDelete();
            $table->foreignId('courier_id')->constrained('managed_accounts')->cascadeOnDelete();
            $table->string('status', 20)->default('assigned');
            $table->dateTime('started_at')->nullable();      // mulai berangkat
            $table->dateTime('picked_up_at')->nullable();    // barang diterima dari konsumen
            $table->dateTime('completed_at')->nullable();    // serah terima di hub
            $table->dateTime('cancelled_at')->nullable();
            $table->string('cancel_reason', 30)->nullable();
            $table->text('cancel_note')->nullable();
            $table->decimal('distance_km', 6, 2)->nullable();
            $table->unsignedSmallInteger('duration_min')->nullable();
            $table->timestamps();

            $table->index(['courier_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pickup_tasks');
    }
};
