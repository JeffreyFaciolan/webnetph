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
        Schema::table('coach_profiles', function (Blueprint $table) {
            // Tracks which expiry reminder was last sent so the daily command
            // never emails the same coach twice for the same milestone.
            $table->timestamp('expiry_alert_target_at')->nullable()->after('trial_ends_at');
            $table->unsignedTinyInteger('expiry_alert_days')->nullable()->after('expiry_alert_target_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('coach_profiles', function (Blueprint $table) {
            $table->dropColumn(['expiry_alert_target_at', 'expiry_alert_days']);
        });
    }
};
