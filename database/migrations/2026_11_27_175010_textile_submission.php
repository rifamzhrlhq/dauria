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
        Schema::create('textile_submissions', function (Blueprint $table) {
            $table->id();
            $table->string('submission_code', 40)->unique();
            $table->foreignId('consumer_id')->constrained('managed_accounts')->cascadeOnDelete();
            $table->foreignId('textile_category_id')->constrained('textile_categories')->restrictOnDelete();
            $table->foreignId('sorting_hub_id')->nullable()->constrained('sorting_hubs')->nullOnDelete();
            $table->string('delivery_method', 30);
            $table->unsignedInteger('estimated_weight_grams');
            $table->unsignedInteger('actual_weight_grams')->nullable();
            $table->text('pickup_address')->nullable();
            $table->string('photo_path')->nullable();
            $table->string('status', 30)->default('pending');
            $table->unsignedInteger('points_earned')->default(0);
            $table->text('rejection_reason')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('textile_submissions');
    }
};
