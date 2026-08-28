<?php

use App\Models\CmsModule;
use App\Models\CmsRole;
use App\Models\ContentPage;
use App\Models\SiteBranding;
use App\Models\User;
use Database\Seeders\CmsAccessSeeder;
use Database\Seeders\ContentPageSeeder;
use Database\Seeders\SiteBrandingSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->seed(CmsAccessSeeder::class);
    $this->seed(SiteBrandingSeeder::class);
    $this->seed(ContentPageSeeder::class);
});

function adminUser(): User
{
    $adminRole = CmsRole::query()->where('slug', CmsRole::SLUG_ADMIN)->firstOrFail();

    return User::factory()->create(['cms_role_id' => $adminRole->id]);
}

function contentManagerWithModule(string $moduleSlug): User
{
    $managerRole = CmsRole::query()->where('slug', CmsRole::SLUG_CONTENT_MANAGER)->firstOrFail();
    $module = CmsModule::query()->where('slug', $moduleSlug)->firstOrFail();
    $manager = User::factory()->create(['cms_role_id' => $managerRole->id]);

    $manager->cmsModules()->attach($module->id);

    return $manager;
}

test('admin can update public branding settings', function () {
    $admin = adminUser();

    $this->actingAs($admin)
        ->put(route('admin.branding.update'), [
            'site_name' => 'Company Coaching Portal',
            'tagline' => 'Training opportunities for partner schools.',
            'primary_color' => '#0f766e',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    $this->assertDatabaseHas('site_brandings', [
        'site_name' => 'Company Coaching Portal',
        'primary_color' => '#0f766e',
        'updated_by' => $admin->id,
    ]);
});

test('admin can upload a home hero banner image', function () {
    Storage::fake('public');

    $admin = adminUser();

    $this->actingAs($admin)
        ->post(route('admin.branding.update'), [
            '_method' => 'put',
            'site_name' => 'Company Coaching Portal',
            'tagline' => 'Training opportunities for partner schools.',
            'primary_color' => '#0f766e',
            'hero_banner' => UploadedFile::fake()->image('hero-banner.jpg', 1600, 900),
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $branding = SiteBranding::query()->firstOrFail();

    expect($branding->hero_banner_path)->not->toBeNull();
    Storage::disk('public')->assertExists($branding->hero_banner_path);
});

test('content manager with pages module can update a basic page', function () {
    $manager = contentManagerWithModule(CmsModule::SLUG_CONTENT_PAGES);
    $page = ContentPage::query()->where('slug', ContentPage::SLUG_ABOUT)->firstOrFail();

    $this->actingAs($manager)
        ->put(route('admin.pages.update', $page), [
            'title' => 'About Our Coaching Program',
            'slug' => 'about',
            'nav_label' => 'About',
            'hero_title' => 'About the training program',
            'hero_subtitle' => 'Updated page copy.',
            'excerpt' => 'Updated excerpt.',
            'body' => 'Updated body content.',
            'sort_order' => 2,
            'is_published' => true,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $this->assertDatabaseHas('content_pages', [
        'id' => $page->id,
        'title' => 'About Our Coaching Program',
        'updated_by' => $manager->id,
    ]);
});

test('content manager without branding module cannot update branding', function () {
    $manager = contentManagerWithModule(CmsModule::SLUG_CONTENT_PAGES);

    $this->actingAs($manager)
        ->put(route('admin.branding.update'), [
            'site_name' => 'Blocked Update',
            'tagline' => 'No access.',
            'primary_color' => '#111111',
        ])
        ->assertForbidden();
});

test('published basic page is visible publicly', function () {
    $this->get('/about')->assertSuccessful();
});
