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
            $table->string('location')->nullable()->after('bio');
            $table->string('phone')->nullable()->after('location');
            $table->unsignedTinyInteger('years_experience')->nullable()->after('phone');
            $table->boolean('accepts_online_sessions')->default(false)->after('years_experience')->index();
            $table->string('profile_photo_path')->nullable()->after('accepts_online_sessions');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('coach_profiles', function (Blueprint $table) {
            $table->dropColumn([
                'location',
                'phone',
                'years_experience',
                'accepts_online_sessions',
                'profile_photo_path',
            ]);
        });
    }
};