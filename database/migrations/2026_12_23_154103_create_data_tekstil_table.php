<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('data_tekstil', function (Blueprint $table) {
            $table->id();
            $table->string('kode_batch')->unique();
            $table->string('kategori_material'); // Katun, Denim, Polyester, dll.
            $table->string('tipe_tekstil'); // Pakaian Bekas, Kain Perca, dll.
            $table->enum('peruntukan', ['reuse', 'recycle']);
            $table->string('grade_kualitas'); // Grade A, Grade B, Grade C
            $table->decimal('berat_bersih', 8, 2);
            $table->integer('jumlah_item')->default(1);
            $table->string('lokasi_rak_gudang')->nullable();
            $table->enum('status_stok', ['tersedia', 'dialokasikan', 'terdistribusi'])->default('tersedia');
            $table->text('keterangan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('data_tekstil');
    }
};
