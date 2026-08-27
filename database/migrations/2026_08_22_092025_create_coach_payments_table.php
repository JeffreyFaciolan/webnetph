<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('coach_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('coach_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('subscription_plan_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('platform_payment_method_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('coach_subscription_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('status')->default('pending')->index();
            $table->decimal('amount', 10, 2);
            $table->string('reference_number')->nullable()->index();
            $table->string('payer_name')->nullable();
            $table->string('proof_path');
            $table->string('plan_name');
            $table->decimal('plan_price', 10, 2);
            $table->unsignedInteger('duration_days');
            $table->string('payment_method_name')->nullable();
            $table->string('payment_account_name')->nullable();
            $table->string('payment_account_number')->nullable();
            $table->text('notes')->nullable();
            $table->text('admin_notes')->nullable();
            $table->dateTime('submitted_at')->index();
            $table->dateTime('reviewed_at')->nullable()->index();
            $table->dateTime('approved_at')->nullable()->index();
            $table->dateTime('rejected_at')->nullable()->index();
            $table->timestamps();

            $table->index(['coach_profile_id', 'status', 'submitted_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('coach_payments');
    }
};
