<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('textile_submissions', function (Blueprint $table) {
            if (!Schema::hasColumn('textile_submissions', 'points_awarded')) {
                $table->unsignedInteger('points_awarded')->default(0)->after('status');
            }
        });
    }

    public function down(): void
    {
        Schema::table('textile_submissions', function (Blueprint $table) {
            if (Schema::hasColumn('textile_submissions', 'points_awarded')) {
                $table->dropColumn('points_awarded');
            }
        });
    }
};