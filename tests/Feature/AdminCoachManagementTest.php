<?php

use App\Enums\CoachProfileStatus;
use App\Enums\UserStatus;
use App\Models\CoachProfile;
use App\Models\CoachService;
use App\Models\Sport;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function manageableCoach(array $profileAttributes = []): array
{
    $coach = User::factory()->coach()->create();
    $profile = CoachProfile::factory()->for($coach)->published()->create([
        'display_name' => 'Coach Manager',
        'headline' => 'Speed and agility coach',
        'bio' => 'Training for athletes.',
        'location' => 'Perth',
        ...$profileAttributes,
    ]);

    $sport = Sport::factory()->create(['name' => 'Basketball', 'slug' => 'basketball']);
    $profile->sports()->sync([$sport->id]);
    CoachService::factory()->for($profile)->create([
        'name' => 'Private Session',
        'is_active' => true,
    ]);

    return [$coach, $profile];
}

test('admin can view coach management table data', function () {
    $this->withoutVite();

    $admin = User::factory()->admin()->create();
    manageableCoach();

    $this->actingAs($admin)
        ->get(route('admin.coaches.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/coaches')
            ->where('summary.totalCoaches', 1)
            ->where('summary.publishedProfiles', 1)
            ->has('coaches', 1)
            ->where('coaches.0.display_name', 'Coach Manager')
            ->where('coaches.0.user.status', UserStatus::Active->value)
            ->where('coaches.0.active_services_count', 1)
            ->where('coaches.0.sports_count', 1));
});

test('admin can manage coach account and profile status', function () {
    $admin = User::factory()->admin()->create();
    [$coach, $profile] = manageableCoach();
    $trialEndsAt = now()->addMonth()->toDateString();

    $this->actingAs($admin)
        ->put(route('admin.coaches.update', $profile), [
            'user_status' => UserStatus::Suspended->value,
            'profile_status' => CoachProfileStatus::Draft->value,
            'trial_ends_at' => $trialEndsAt,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    $profile->refresh();
    $coach->refresh();

    expect($coach->status)->toBe(UserStatus::Suspended)
        ->and($profile->status)->toBe(CoachProfileStatus::Draft)
        ->and($profile->published_at)->toBeNull()
        ->and($profile->trial_ends_at->toDateString())->toBe($trialEndsAt);
});

test('non admins cannot manage coaches', function () {
    $coachUser = User::factory()->coach()->create();
    [$coach, $profile] = manageableCoach();

    $this->actingAs($coachUser)
        ->get(route('admin.coaches.index'))
        ->assertForbidden();

    $this->actingAs($coachUser)
        ->put(route('admin.coaches.update', $profile), [
            'user_status' => UserStatus::Suspended->value,
            'profile_status' => CoachProfileStatus::Draft->value,
        ])
        ->assertForbidden();
});

test('admin cannot publish an incomplete coach profile', function () {
    $admin = User::factory()->admin()->create();
    $coach = User::factory()->coach()->create();
    $profile = CoachProfile::factory()->for($coach)->create([
        'headline' => null,
        'bio' => null,
        'location' => null,
        'status' => CoachProfileStatus::Draft,
        'published_at' => null,
    ]);

    $this->actingAs($admin)
        ->put(route('admin.coaches.update', $profile), [
            'user_status' => UserStatus::Active->value,
            'profile_status' => CoachProfileStatus::Published->value,
            'trial_ends_at' => null,
        ])
        ->assertSessionHasErrors(['profile_status']);

    expect($profile->refresh()->status)->toBe(CoachProfileStatus::Draft);
});