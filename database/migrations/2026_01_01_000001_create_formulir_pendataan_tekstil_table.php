<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('formulir_pendataan_tekstil', function (Blueprint $table) {
            $table->id();
            $table->foreignId('konsumen_id')->constrained('users')->onDelete('cascade');
            $table->string('kode_formulir')->unique();
            $table->decimal('estimasi_berat', 8, 2);
            $table->decimal('berat_aktual', 8, 2)->nullable();
            $table->string('foto_tumpukan')->nullable();
            $table->enum('metode_pengiriman', ['pickup_kurir', 'pengiriman_mandiri']);
            $table->enum('status_verifikasi', ['pending', 'diverifikasi', 'peringatan', 'ditolak'])->default('pending');
            $table->enum('status_transaksi', ['menunggu_kedatangan', 'dalam_proses', 'selesai', 'dibatalkan'])->default('menunggu_kedatangan');
            $table->text('catatan_tambahan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('formulir_pendataan_tekstil');
    }
};
