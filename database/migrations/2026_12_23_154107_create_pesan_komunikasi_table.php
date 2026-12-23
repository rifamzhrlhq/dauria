<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pesan_komunikasi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sender_id')->constrained('managed_accounts')->onDelete('cascade');
            $table->foreignId('receiver_id')->constrained('managed_accounts')->onDelete('cascade');
            $table->foreignId('permintaan_id')->nullable()->constrained('formulir_permintaan_tekstil')->onDelete('set null');
            $table->text('pesan');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pesan_komunikasi');
    }
};
