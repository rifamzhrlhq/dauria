<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('pickup_status_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pickup_task_id')->constrained()->cascadeOnDelete();
            $table->string('from_status', 20)->nullable();
            $table->string('to_status', 20);
            $table->foreignId('changed_by')->nullable()->constrained('managed_accounts')->nullOnDelete();
            $table->text('note')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('pickup_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pickup_task_id')->constrained()->cascadeOnDelete();
            $table->string('type', 20);
            $table->string('path');
            $table->foreignId('uploaded_by')->nullable()->constrained('managed_accounts')->nullOnDelete();
            $table->timestamps();

            $table->index(['pickup_task_id', 'type']);
        });

        Schema::create('pickup_communications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pickup_task_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sender_id')->nullable()->constrained('managed_accounts')->nullOnDelete();
            $table->string('type', 10);
            $table->text('message')->nullable();
            $table->unsignedInteger('call_duration_sec')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pickup_communications');
        Schema::dropIfExists('pickup_photos');
        Schema::dropIfExists('pickup_status_logs');
    }
};
