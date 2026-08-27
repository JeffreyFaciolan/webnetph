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
        Schema::create('site_brandings', function (Blueprint $table) {
            $table->id();
            $table->string('site_name')->default('OJT Program');
            $table->string('tagline')->nullable();
            $table->string('primary_color', 7)->default('#059669');
            $table->string('logo_path')->nullable();
            $table->string('favicon_path')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('site_brandings');
    }
};