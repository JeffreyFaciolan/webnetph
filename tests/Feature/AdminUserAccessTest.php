<?php

use App\Models\CmsModule;
use App\Models\CmsRole;
use App\Models\User;
use Database\Seeders\CmsAccessSeeder;

beforeEach(function () {
    $this->seed(CmsAccessSeeder::class);
});

test('admin can assign a role and module access to a user', function () {
    $adminRole = CmsRole::query()->where('slug', CmsRole::SLUG_ADMIN)->firstOrFail();
    $managerRole = CmsRole::query()->where('slug', CmsRole::SLUG_CONTENT_MANAGER)->firstOrFail();
    $programsModule = CmsModule::query()->where('slug', CmsModule::SLUG_OJT_PROGRAMS)->firstOrFail();

    $admin = User::factory()->create(['cms_role_id' => $adminRole->id]);
    $manager = User::factory()->create();

    $this->actingAs($admin)
        ->put(route('admin.access.update', $manager), [
            'cms_role_id' => $managerRole->id,
            'module_ids' => [$programsModule->id],
        ])
        ->assertRedirect();

    expect($manager->fresh()->cms_role_id)->toBe($managerRole->id);

    $this->assertDatabaseHas('user_module_access', [
        'user_id' => $manager->id,
        'cms_module_id' => $programsModule->id,
        'granted_by' => $admin->id,
    ]);
});

test('non admin users cannot manage module access', function () {
    $managerRole = CmsRole::query()->where('slug', CmsRole::SLUG_CONTENT_MANAGER)->firstOrFail();
    $programsModule = CmsModule::query()->where('slug', CmsModule::SLUG_OJT_PROGRAMS)->firstOrFail();

    $manager = User::factory()->create(['cms_role_id' => $managerRole->id]);
    $target = User::factory()->create();

    $this->actingAs($manager)
        ->put(route('admin.access.update', $target), [
            'cms_role_id' => $managerRole->id,
            'module_ids' => [$programsModule->id],
        ])
        ->assertForbidden();
});