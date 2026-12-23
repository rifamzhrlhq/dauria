<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengiriman_tekstil', function (Blueprint $table) {
            $table->id();
            $table->foreignId('permintaan_id')->constrained('formulir_permintaan_tekstil')->onDelete('cascade');
            $table->foreignId('staf_gudang_id')->constrained('managed_accounts')->onDelete('cascade');
            $table->string('kode_pengiriman')->unique();
            $table->dateTime('jadwal_pengiriman');
            $table->string('rute_tujuan');
            $table->enum('status_pengiriman', ['dijadwalkan', 'dalam_perjalanan', 'diterima', 'berkendala'])->default('dijadwalkan');
            $table->text('catatan_logistik')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengiriman_tekstil');
    }
};
