<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('managed_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('account_code', 30)->unique();
            $table->string('name', 150);
            $table->string('email', 150)->unique();
            $table->string('phone', 25)->nullable();
            $table->enum('role', ['consumer', 'courier', 'sorting_hub', 'warehouse', 'partner', 'admin']);
            $table->enum('status', ['active', 'suspended', 'inactive'])->default('active');
            $table->text('suspended_reason')->nullable();
            $table->text('address')->nullable();
            $table->unsignedInteger('points_balance')->default(0);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('textile_categories', function (Blueprint $table) {
            $table->id();
            $table->string('code', 20)->unique();
            $table->string('name', 100);
            $table->string('slug', 120)->unique();
            $table->enum('material_type', ['reusable', 'recyclable', 'mixed'])->default('recyclable');
            $table->decimal('points_per_gram', 8, 2)->default(1.00);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('system_parameters', function (Blueprint $table) {
            $table->id();
            $table->string('key', 100)->unique();
            $table->string('label', 150);
            $table->string('value', 255);
            $table->enum('data_type', ['integer', 'decimal', 'boolean', 'string'])->default('integer');
            $table->text('description')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->timestamps();
        });

        Schema::create('vouchers', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique();
            $table->string('title', 150);
            $table->string('partner_name', 100)->nullable();
            $table->text('description')->nullable();
            $table->unsignedInteger('points_required');
            $table->unsignedInteger('stock_quota')->default(0);
            $table->unsignedInteger('redeemed_count')->default(0);
            $table->dateTime('valid_from');
            $table->dateTime('valid_until');
            $table->string('image_path', 255)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('bug_reports', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_code', 30)->unique();
            $table->foreignId('reporter_id')->nullable()->constrained('managed_accounts')->nullOnDelete();
            $table->string('reporter_role', 50)->nullable();
            $table->string('title', 200);
            $table->text('description');
            $table->enum('severity', ['low', 'medium', 'high', 'critical'])->default('medium');
            $table->enum('status', ['open', 'in_progress', 'resolved', 'rejected'])->default('open');
            $table->text('admin_notes')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();
        });

        Schema::create('circulation_analytics_logs', function (Blueprint $table) {
            $table->id();
            $table->date('record_date')->index();
            $table->foreignId('textile_category_id')->constrained('textile_categories')->cascadeOnDelete();
            $table->unsignedBigInteger('collected_weight_grams')->default(0);
            $table->unsignedBigInteger('sorted_weight_grams')->default(0);
            $table->unsignedBigInteger('distributed_weight_grams')->default(0);
            $table->unsignedBigInteger('total_points_issued')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('circulation_analytics_logs');
        Schema::dropIfExists('bug_reports');
        Schema::dropIfExists('vouchers');
        Schema::dropIfExists('system_parameters');
        Schema::dropIfExists('textile_categories');
        Schema::dropIfExists('managed_accounts');
    }
};
