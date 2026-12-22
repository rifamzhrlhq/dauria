<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('account_otps', function (Blueprint $table) {
            $table->id();
            $table->foreignId('managed_account_id')
                ->constrained('managed_accounts')
                ->cascadeOnDelete();
            $table->string('code', 6);
            $table->string('purpose', 30); // 'password_reset' | 'account_verification'
            $table->timestamp('expires_at');
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();

            $table->index(['managed_account_id', 'purpose']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('account_otps');
    }
};
