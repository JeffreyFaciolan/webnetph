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
            // Coaches who don't want to maintain availability can publish a
            // contact-only profile instead of accepting online bookings.
            $table->string('booking_mode', 20)->default('contact')->after('accepts_online_sessions')->index();
            $table->string('contact_messenger')->nullable()->after('phone');
            $table->string('contact_whatsapp')->nullable()->after('contact_messenger');
            $table->string('contact_facebook')->nullable()->after('contact_whatsapp');
            $table->string('contact_instagram')->nullable()->after('contact_facebook');
            $table->string('contact_website')->nullable()->after('contact_instagram');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('coach_profiles', function (Blueprint $table) {
            $table->dropColumn([
                'booking_mode',
                'contact_messenger',
                'contact_whatsapp',
                'contact_facebook',
                'contact_instagram',
                'contact_website',
            ]);
        });
    }
};
