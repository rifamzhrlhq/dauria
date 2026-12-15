<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. DataTekstil / Stok Gudang Terpilah
        Schema::create('warehouse_textiles', function (Blueprint $table) {
            $table->id();
            $table->string('textile_code', 30)->unique();
            $table->foreignId('textile_category_id')->constrained('textile_categories')->restrictOnDelete();
            $table->string('material', 100); // Contoh: Katun, Denim, Polyester
            $table->enum('grade', ['A', 'B', 'C'])->default('A');
            $table->enum('allocation_type', ['reuse', 'recycle'])->default('reuse');
            $table->unsignedInteger('available_quantity')->default(0); // Satuan pcs (untuk reuse)
            $table->decimal('available_weight_kg', 10, 2)->default(0); // Satuan kg (untuk recycle)
            $table->string('rack_location', 50)->nullable();
            $table->enum('availability_status', ['available', 'limited', 'out_of_stock'])->default('available');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // 2. MaterialRequest & Reservasi Mitra
        Schema::create('material_requests', function (Blueprint $table) {
            $table->id();
            $table->string('request_code', 35)->unique();
            $table->foreignId('partner_id')->constrained('managed_accounts')->cascadeOnDelete();
            $table->foreignId('warehouse_textile_id')->nullable()->constrained('warehouse_textiles')->nullOnDelete();
            $table->foreignId('textile_category_id')->nullable()->constrained('textile_categories')->nullOnDelete();
            $table->enum('request_type', ['reuse', 'recycle']);
            $table->boolean('is_reservation')->default(false); // true jika mengajukan reservasi saat stok kosong
            $table->string('material_needed', 100);
            $table->unsignedInteger('requested_quantity')->nullable(); // Wajib untuk reuse
            $table->decimal('requested_weight_kg', 10, 2)->nullable(); // Wajib untuk recycle
            $table->date('needed_date')->nullable();
            $table->string('status', 30)->default('submitted');
            // State: draft, submitted, validating, matched, reserved, processing, in_transit, received, verified, complaint_submitted, cancelled
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // 3. Pengiriman Tekstil Gudang -> Mitra
        Schema::create('textile_deliveries', function (Blueprint $table) {
            $table->id();
            $table->string('delivery_code', 35)->unique();
            $table->foreignId('material_request_id')->constrained('material_requests')->cascadeOnDelete();
            $table->foreignId('partner_id')->constrained('managed_accounts')->cascadeOnDelete();
            $table->string('courier_name', 100)->nullable();
            $table->string('route_info', 255)->nullable();
            $table->dateTime('scheduled_at')->nullable();
            $table->dateTime('delivered_at')->nullable();
            $table->string('status', 30)->default('in_transit');
            // State: processing, in_transit, received, verified, not_received, mismatch
            $table->boolean('is_verified')->default(false);
            $table->string('verification_result', 30)->nullable(); // sesuai, tidak_sesuai, sebagian_sesuai
            $table->text('verification_notes')->nullable();
            $table->timestamps();
        });

        // 4. Pengaduan Mitra (FR-47)
        Schema::create('mitra_complaints', function (Blueprint $table) {
            $table->id();
            $table->string('complaint_code', 35)->unique();
            $table->foreignId('partner_id')->constrained('managed_accounts')->cascadeOnDelete();
            $table->foreignId('material_request_id')->nullable()->constrained('material_requests')->nullOnDelete();
            $table->foreignId('textile_delivery_id')->nullable()->constrained('textile_deliveries')->nullOnDelete();
            $table->enum('category', [
                'not_received',
                'quantity_mismatch',
                'condition_mismatch',
                'delivery_issue',
                'other'
            ]);
            $table->text('description');
            $table->string('evidence_path')->nullable();
            $table->enum('status', ['submitted', 'under_review', 'approved', 'rejected'])->default('submitted');
            $table->text('warehouse_response')->nullable();
            $table->timestamps();
        });

        // 5. Komunikasi Chat Mitra <-> Staf Gudang
        Schema::create('warehouse_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('partner_id')->constrained('managed_accounts')->cascadeOnDelete();
            $table->foreignId('material_request_id')->nullable()->constrained('material_requests')->nullOnDelete();
            $table->enum('sender_role', ['partner', 'warehouse']);
            $table->string('sender_name', 120);
            $table->text('message');
            $table->boolean('is_read')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('warehouse_messages');
        Schema::dropIfExists('mitra_complaints');
        Schema::dropIfExists('textile_deliveries');
        Schema::dropIfExists('material_requests');
        Schema::dropIfExists('warehouse_textiles');
    }
};
