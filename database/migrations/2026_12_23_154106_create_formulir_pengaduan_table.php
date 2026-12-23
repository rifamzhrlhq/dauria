<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('formulir_pengaduan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mitra_id')->constrained('managed_accounts')->onDelete('cascade');
            $table->foreignId('pengiriman_id')->constrained('pengiriman_tekstil')->onDelete('cascade');
            $table->string('kategori_masalah');
            $table->text('deskripsi_masalah');
            $table->string('bukti_foto')->nullable();
            $table->enum('hasil_verifikasi', ['pending', 'diterima', 'ditolak'])->default('pending');
            $table->text('alasan_penolakan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('formulir_pengaduan');
    }
};
