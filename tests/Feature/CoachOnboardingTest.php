<?php

use App\Enums\CoachProfileStatus;
use App\Models\CoachProfile;
use App\Models\CmsRole;
use App\Models\User;
use Database\Seeders\CmsAccessSeeder;

beforeEach(function () {
    $this->seed(CmsAccessSeeder::class);
});

it('allows verified coaches to access their coach profile', function () {
    $coach = User::factory()->coach()->create();
    CoachProfile::factory()->for($coach)->create([
        'display_name' => 'Verified Coach',
        'status' => CoachProfileStatus::Draft,
    ]);

    $this->withoutVite();

    $this->actingAs($coach)
        ->get(route('coach.profile.edit'))
        ->assertSuccessful();
});

it('requires email verification before coach profile access', function () {
    $coach = User::factory()->coach()->unverified()->create();
    CoachProfile::factory()->for($coach)->create();

    $this->actingAs($coach)
        ->get(route('coach.profile.edit'))
        ->assertRedirect(route('verification.notice', absolute: false));
});

it('blocks non-coach users from coach-only routes', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('coach.profile.edit'))
        ->assertForbidden();
});

it('blocks coaches from admin routes', function () {
    $coach = User::factory()->coach()->create();

    $this->actingAs($coach)
        ->get(route('admin.users.index'))
        ->assertForbidden();
});

it('allows role-based admins to access admin routes', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('admin.users.index'))
        ->assertSuccessful();
});

it('keeps legacy cms-role admins valid during the transition', function () {
    $adminRole = CmsRole::query()->where('slug', CmsRole::SLUG_ADMIN)->firstOrFail();
    $admin = User::factory()->coach()->create(['cms_role_id' => $adminRole->id]);

    $this->actingAs($admin)
        ->get(route('admin.users.index'))
        ->assertSuccessful();
});