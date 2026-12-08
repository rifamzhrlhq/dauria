<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('managed_accounts', function (Blueprint $table) {
            $table->string('role', 50)->change();
            $table->string('status', 50)->default('active')->change();
        });
    }

    public function down(): void
    {
        //
    }
};