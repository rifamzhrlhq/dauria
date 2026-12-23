<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('formulir_permintaan_tekstil', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mitra_id')->constrained('managed_accounts')->onDelete('cascade');
            $table->string('kode_permintaan')->unique();
            $table->string('kategori_material');
            $table->enum('peruntukan', ['reuse', 'recycle']);
            $table->decimal('jumlah_kebutuhan_kg', 8, 2);
            $table->enum('status_permintaan', ['submitted', 'validating', 'matched', 'reserved', 'processing', 'completed', 'rejected'])->default('submitted');
            $table->text('catatan_mitra')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('formulir_permintaan_tekstil');
    }
};
