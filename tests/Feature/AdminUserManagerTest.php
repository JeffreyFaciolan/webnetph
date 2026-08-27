<?php

use App\Models\CmsModule;
use App\Models\CmsRole;
use App\Models\User;
use Database\Seeders\CmsAccessSeeder;
use Illuminate\Support\Facades\Hash;

beforeEach(function () {
    $this->seed(CmsAccessSeeder::class);
});

function adminAccount(): User
{
    $adminRole = CmsRole::query()->where('slug', CmsRole::SLUG_ADMIN)->firstOrFail();

    return User::factory()->create(['cms_role_id' => $adminRole->id]);
}

function contentManagerRole(): CmsRole
{
    return CmsRole::query()->where('slug', CmsRole::SLUG_CONTENT_MANAGER)->firstOrFail();
}

test('admin can create a cms user with module access', function () {
    $admin = adminAccount();
    $managerRole = contentManagerRole();
    $pagesModule = CmsModule::query()->where('slug', CmsModule::SLUG_CONTENT_PAGES)->firstOrFail();

    $this->actingAs($admin)
        ->post(route('admin.users.store'), [
            'name' => 'Content Editor',
            'email' => 'editor@example.com',
            'password' => 'password123',
            'cms_role_id' => $managerRole->id,
            'module_ids' => [$pagesModule->id],
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    $user = User::query()->where('email', 'editor@example.com')->firstOrFail();

    expect($user->name)->toBe('Content Editor')
        ->and($user->cms_role_id)->toBe($managerRole->id)
        ->and(Hash::check('password123', $user->password))->toBeTrue();

    $this->assertDatabaseHas('user_module_access', [
        'user_id' => $user->id,
        'cms_module_id' => $pagesModule->id,
        'granted_by' => $admin->id,
    ]);
});

test('admin can update a cms user without changing password', function () {
    $admin = adminAccount();
    $managerRole = contentManagerRole();
    $brandingModule = CmsModule::query()->where('slug', CmsModule::SLUG_BRANDING)->firstOrFail();
    $user = User::factory()->create([
        'cms_role_id' => $managerRole->id,
        'password' => 'old-password',
    ]);
    $oldPassword = $user->password;

    $this->actingAs($admin)
        ->put(route('admin.users.update', $user), [
            'name' => 'Updated Editor',
            'email' => 'updated-editor@example.com',
            'password' => '',
            'cms_role_id' => $managerRole->id,
            'module_ids' => [$brandingModule->id],
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $user->refresh();

    expect($user->name)->toBe('Updated Editor')
        ->and($user->email)->toBe('updated-editor@example.com')
        ->and($user->password)->toBe($oldPassword);

    $this->assertDatabaseHas('user_module_access', [
        'user_id' => $user->id,
        'cms_module_id' => $brandingModule->id,
        'granted_by' => $admin->id,
    ]);
});

test('admin cannot delete their own account', function () {
    $admin = adminAccount();

    $this->actingAs($admin)
        ->delete(route('admin.users.destroy', $admin))
        ->assertSessionHasErrors('user');

    $this->assertDatabaseHas('users', [
        'id' => $admin->id,
    ]);
});

test('non admin cannot manage cms users', function () {
    $manager = User::factory()->create(['cms_role_id' => contentManagerRole()->id]);
    $target = User::factory()->create();

    $this->actingAs($manager)
        ->put(route('admin.users.update', $target), [
            'name' => 'Blocked',
            'email' => 'blocked@example.com',
            'password' => '',
            'cms_role_id' => contentManagerRole()->id,
            'module_ids' => [],
        ])
        ->assertForbidden();
});
