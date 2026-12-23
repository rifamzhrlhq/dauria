<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('peringatan_konsumen', function (Blueprint $table) {
            $table->id();
            $table->foreignId('formulir_id')->constrained('formulir_pendataan_tekstil')->onDelete('cascade');
            $table->foreignId('konsumen_id')->constrained('managed_accounts')->onDelete('cascade');
            $table->foreignId('sorting_hub_id')->constrained('managed_accounts')->onDelete('cascade');
            $table->string('alasan_peringatan');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('peringatan_konsumen');
    }
};
