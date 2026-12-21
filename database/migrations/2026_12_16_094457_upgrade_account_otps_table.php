<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('account_otps', function (Blueprint $table) {
            $table->string('code', 6)->nullable()->change();            // alur lama masih boleh isi
            $table->string('code_hash')->nullable()->after('code');     // alur baru: hash
            $table->unsignedTinyInteger('attempts')->default(0)->after('code_hash');
            $table->timestamp('last_sent_at')->nullable()->after('attempts');
        });
    }

    public function down(): void
    {
        Schema::table('account_otps', function (Blueprint $table) {
            $table->dropColumn(['code_hash', 'attempts', 'last_sent_at']);
            $table->string('code', 6)->nullable(false)->change();
        });
    }
};