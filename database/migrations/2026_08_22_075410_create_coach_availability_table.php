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
        Schema::create('coach_availability', function (Blueprint $table) {
            $table->id();
            $table->foreignId('coach_profile_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('weekday')->index();
            $table->time('starts_at');
            $table->time('ends_at');
            $table->unsignedSmallInteger('slot_interval_minutes')->default(60);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();

            $table->unique(['coach_profile_id', 'weekday', 'starts_at', 'ends_at'], 'coach_availability_unique_window');
            $table->index(['coach_profile_id', 'weekday', 'is_active']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('coach_availability');
    }
};