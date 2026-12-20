<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            // System pages (home, about, contact, privacy-policy, terms) carry a key
            // so code can find them even if an editor changes the slug.
            $table->string('key', 50)->nullable()->unique();
            $table->string('template', 20);
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('summary')->nullable();
            $table->json('sections')->nullable();
            $table->longText('body')->nullable();
            $this->seoColumns($table);
            $this->publishingColumns($table);
        });

        Schema::create('product_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('summary')->nullable();
            $table->text('description')->nullable();
            $table->foreignId('image_id')->nullable()->constrained('media')->nullOnDelete();
            $this->seoColumns($table);
            $this->publishingColumns($table);
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_category_id')->constrained()->restrictOnDelete();
            $table->string('type', 20)->default('service');
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('summary')->nullable();
            $table->longText('body')->nullable();
            $table->foreignId('image_id')->nullable()->constrained('media')->nullOnDelete();
            $table->boolean('is_featured')->default(false)->index();
            $this->seoColumns($table);
            $this->publishingColumns($table);
        });

        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('client_name')->nullable();
            $table->string('industry', 100)->nullable()->index();
            $table->date('completed_on')->nullable();
            $table->string('project_url')->nullable();
            $table->text('summary')->nullable();
            $table->longText('challenge')->nullable();
            $table->longText('solution')->nullable();
            $table->longText('outcome')->nullable();
            $table->foreignId('image_id')->nullable()->constrained('media')->nullOnDelete();
            $table->boolean('is_featured')->default(false)->index();
            $this->seoColumns($table);
            $this->publishingColumns($table);
        });

        Schema::create('product_project', function (Blueprint $table) {
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->primary(['product_id', 'project_id']);
        });

        Schema::create('partners', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('partner_type', 100)->nullable();
            $table->text('description')->nullable();
            $table->string('website_url')->nullable();
            $table->foreignId('logo_id')->nullable()->constrained('media')->nullOnDelete();
            $table->boolean('is_featured')->default(false)->index();
            $this->publishingColumns($table);
        });

        Schema::create('team_members', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('position')->nullable();
            $table->text('bio')->nullable();
            $table->string('profile_url')->nullable();
            $table->foreignId('photo_id')->nullable()->constrained('media')->nullOnDelete();
            $this->publishingColumns($table);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('team_members');
        Schema::dropIfExists('partners');
        Schema::dropIfExists('product_project');
        Schema::dropIfExists('projects');
        Schema::dropIfExists('products');
        Schema::dropIfExists('product_categories');
        Schema::dropIfExists('pages');
    }

    private function seoColumns(Blueprint $table): void
    {
        $table->string('meta_title')->nullable();
        $table->string('meta_description', 320)->nullable();
        $table->foreignId('og_image_id')->nullable()->constrained('media')->nullOnDelete();
    }

    /**
     * Draft/published state with optional scheduling: an item is public only when
     * status = published and published_at <= now().
     */
    private function publishingColumns(Blueprint $table): void
    {
        $table->unsignedInteger('sort_order')->default(0)->index();
        $table->string('status', 20)->default('draft');
        $table->timestamp('published_at')->nullable();
        $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
        $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
        $table->timestamps();

        $table->index(['status', 'published_at']);
    }
};
