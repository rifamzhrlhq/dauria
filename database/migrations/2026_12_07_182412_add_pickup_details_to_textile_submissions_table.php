<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('textile_submissions', function (Blueprint $table) {
            if (!Schema::hasColumn('textile_submissions', 'pickup_latitude')) {
                $table->decimal('pickup_latitude', 10, 7)->nullable()->after('pickup_address');
            }
            if (!Schema::hasColumn('textile_submissions', 'pickup_longitude')) {
                $table->decimal('pickup_longitude', 10, 7)->nullable()->after('pickup_latitude');
            }
            if (!Schema::hasColumn('textile_submissions', 'pickup_schedule')) {
                $table->dateTime('pickup_schedule')->nullable()->after('pickup_longitude');
            }
        });
    }

    public function down(): void
    {
        Schema::table('textile_submissions', function (Blueprint $table) {
            $columns = array_filter(
                ['pickup_latitude', 'pickup_longitude', 'pickup_schedule'],
                fn ($col) => Schema::hasColumn('textile_submissions', $col)
            );
            if (!empty($columns)) {
                $table->dropColumn($columns);
            }
        });
    }
};