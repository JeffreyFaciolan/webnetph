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
            // PSGC codes power exact directory filtering; the names are stored
            // alongside them so listings never need a live API call to render.
            $table->string('location_province_code', 20)->nullable()->after('location')->index();
            $table->string('location_province')->nullable()->after('location_province_code');
            $table->string('location_city_code', 20)->nullable()->after('location_province')->index();
            $table->string('location_city')->nullable()->after('location_city_code');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('coach_profiles', function (Blueprint $table) {
            $table->dropColumn([
                'location_province_code',
                'location_province',
                'location_city_code',
                'location_city',
            ]);
        });
    }
};
