<?php

use App\Enums\CoachProfileStatus;
use App\Models\CoachProfile;
use App\Models\CoachService;
use App\Models\Sport;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

function coachWithProfile(): array
{
    $coach = User::factory()->coach()->create();
    $profile = CoachProfile::factory()->for($coach)->create([
        'slug' => null,
        'headline' => null,
        'bio' => null,
        'location' => null,
        'status' => CoachProfileStatus::Draft,
    ]);

    return [$coach, $profile];
}

it('allows a coach to save draft profile details, sports, and services', function () {
    [$coach, $profile] = coachWithProfile();
    $sport = Sport::factory()->create(['name' => 'Basketball', 'slug' => 'basketball']);

    $this->actingAs($coach)
        ->put(route('coach.profile.update'), [
            'display_name' => 'Coach Taylor',
            'slug' => '',
            'headline' => 'Player development coach',
            'bio' => 'I help athletes improve their fundamentals.',
            'location' => 'Perth',
            'location_province_code' => '072200000',
            'location_province' => 'Cebu',
            'location_city_code' => '072217000',
            'location_city' => 'Cebu City',
            'contacts' => [
                ['type' => 'phone', 'value' => '555-1234'],
            ],
            'booking_mode' => 'contact',
            'years_experience' => 8,
            'accepts_online_sessions' => true,
            'sport_ids' => [$sport->id],
            'services' => [
                [
                    'name' => 'Private Session',
                    'description' => 'Individual skill work.',
                    'duration_minutes' => 60,
                    'price' => 90,
                    'is_active' => true,
                ],
            ],
            'publish' => false,
        ])
        ->assertRedirect(route('coach.profile.edit', absolute: false))
        ->assertSessionHasNoErrors();

    $profile->refresh();

    expect($profile->display_name)->toBe('Coach Taylor')
        ->and($profile->slug)->toBe('coach-taylor')
        ->and($profile->location)->toBe('Cebu City, Cebu')
        ->and($profile->location_province_code)->toBe('072200000')
        ->and($profile->location_city_code)->toBe('072217000')
        ->and($profile->status)->toBe(CoachProfileStatus::Draft)
        ->and($profile->sports()->pluck('sports.id')->all())->toBe([$sport->id])
        ->and($profile->services)->toHaveCount(1)
        ->and($profile->services()->first()->name)->toBe('Private Session');
});

it('blocks publishing until required profile pieces are complete', function () {
    [$coach] = coachWithProfile();

    $this->actingAs($coach)
        ->put(route('coach.profile.update'), [
            'display_name' => 'Coach Taylor',
            'slug' => '',
            'headline' => '',
            'bio' => '',
            'location' => '',
            'booking_mode' => 'contact',
            'sport_ids' => [],
            'services' => [],
            'publish' => true,
        ])
        ->assertSessionHasErrors(['bio', 'location', 'sport_ids', 'services']);
});

it('publishes successfully without a slug or headline, auto-generating the slug from the display name', function () {
    [$coach, $profile] = coachWithProfile();
    $sport = Sport::factory()->create(['name' => 'Athletics', 'slug' => 'athletics']);

    $this->actingAs($coach)
        ->put(route('coach.profile.update'), [
            'display_name' => 'Coach No Slug',
            'slug' => '',
            'headline' => '',
            'bio' => 'A bio long enough to pass validation.',
            'location' => 'Cebu City, Cebu',
            'booking_mode' => 'contact',
            'contacts' => [
                ['type' => 'phone', 'value' => '555-0000'],
            ],
            'sport_ids' => [$sport->id],
            'services' => [
                [
                    'name' => 'Private Session',
                    'duration_minutes' => 60,
                    'price' => 90,
                    'is_active' => true,
                ],
            ],
            'publish' => true,
        ])
        ->assertRedirect(route('coach.profile.edit', absolute: false))
        ->assertSessionHasNoErrors();

    $profile->refresh();

    expect($profile->slug)->toBe('coach-no-slug')
        ->and($profile->headline)->toBeNull()
        ->and($profile->status)->toBe(CoachProfileStatus::Published);
});

it('publishes a complete coach profile with sport, service, and uploaded photo', function () {
    Storage::fake('public');

    [$coach, $profile] = coachWithProfile();
    $sport = Sport::factory()->create(['name' => 'Swimming', 'slug' => 'swimming']);

    $this->actingAs($coach)
        ->put(route('coach.profile.update'), [
            'display_name' => 'Coach Marina',
            'slug' => 'coach-marina',
            'headline' => 'Competitive swim technique coach',
            'bio' => 'Technique, pacing, and race preparation for swimmers.',
            'location' => 'Perth Aquatic Centre',
            'contacts' => [
                ['type' => 'phone', 'value' => '555-9876'],
            ],
            'booking_mode' => 'contact',
            'years_experience' => 12,
            'accepts_online_sessions' => false,
            'profile_photo' => UploadedFile::fake()->image('coach.jpg', 800, 800),
            'sport_ids' => [$sport->id],
            'services' => [
                [
                    'name' => 'Stroke Analysis',
                    'description' => 'Poolside technical review.',
                    'duration_minutes' => 45,
                    'price' => 110,
                    'is_active' => true,
                ],
            ],
            'publish' => true,
        ])
        ->assertRedirect(route('coach.profile.edit', absolute: false))
        ->assertSessionHasNoErrors();

    $profile->refresh();

    expect($profile->status)->toBe(CoachProfileStatus::Published)
        ->and($profile->published_at)->not->toBeNull()
        ->and($profile->slug)->toBe('coach-marina')
        ->and($profile->profile_photo_path)->toStartWith('coach-profiles/');

    Storage::disk('public')->assertExists($profile->profile_photo_path);
});

it('requires complete service rows when any service value is entered', function () {
    [$coach] = coachWithProfile();

    $this->actingAs($coach)
        ->put(route('coach.profile.update'), [
            'display_name' => 'Coach Taylor',
            'services' => [
                [
                    'name' => 'Private Session',
                    'duration_minutes' => '',
                    'price' => '',
                    'is_active' => true,
                ],
            ],
            'publish' => false,
        ])
        ->assertSessionHasErrors(['services.0.duration_minutes', 'services.0.price']);
});

it('does not let an admin update the coach profile editor route', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->put(route('coach.profile.update'), [
            'display_name' => 'Blocked',
            'publish' => false,
        ])
        ->assertForbidden();
});