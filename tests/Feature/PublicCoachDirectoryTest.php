<?php

use App\Enums\CoachProfileStatus;
use App\Enums\UserStatus;
use App\Models\CoachProfile;
use App\Models\CoachService;
use App\Models\Sport;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;

function publishedCoachProfile(array $profileAttributes = [], ?Sport $sport = null): CoachProfile
{
    $coach = User::factory()->coach()->create();
    $profile = CoachProfile::factory()
        ->for($coach)
        ->published()
        ->create([
            'slug' => $profileAttributes['slug'] ?? fake()->unique()->slug(),
            'display_name' => $profileAttributes['display_name'] ?? fake()->name(),
            'headline' => $profileAttributes['headline'] ?? 'Performance coach',
            'bio' => $profileAttributes['bio'] ?? 'Public coaching profile.',
            'location' => $profileAttributes['location'] ?? 'Perth',
            'accepts_online_sessions' => $profileAttributes['accepts_online_sessions'] ?? false,
            ...$profileAttributes,
        ]);

    $sport ??= Sport::factory()->create();
    $profile->sports()->sync([$sport->id]);

    CoachService::factory()->for($profile)->create([
        'name' => 'Private Coaching',
        'duration_minutes' => 60,
        'price' => 85,
        'is_active' => true,
    ]);

    return $profile;
}

it('shows published coaches in the public directory', function () {
    $this->withoutVite();

    $sport = Sport::factory()->create(['name' => 'Basketball', 'slug' => 'basketball']);
    publishedCoachProfile([
        'slug' => 'coach-jordan',
        'display_name' => 'Coach Jordan',
        'headline' => 'Basketball skills coach',
    ], $sport);

    $this->get(route('coaches.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('coaches/index')
            ->has('coaches.data', 1)
            ->where('coaches.data.0.display_name', 'Coach Jordan')
            ->where('coaches.data.0.sports.0.name', 'Basketball'));
});

it('filters public coaches by sport, search, and online sessions', function () {
    $this->withoutVite();

    $basketball = Sport::factory()->create(['name' => 'Basketball', 'slug' => 'basketball']);
    $swimming = Sport::factory()->create(['name' => 'Swimming', 'slug' => 'swimming']);

    publishedCoachProfile([
        'slug' => 'coach-online-basketball',
        'display_name' => 'Online Basketball Coach',
        'headline' => 'Remote shooting form coaching',
        'accepts_online_sessions' => true,
    ], $basketball);

    publishedCoachProfile([
        'slug' => 'coach-pool',
        'display_name' => 'Pool Coach',
        'headline' => 'In-person swimming coaching',
        'accepts_online_sessions' => false,
    ], $swimming);

    $this->get(route('coaches.index', [
        'q' => 'shooting',
        'sport' => 'basketball',
        'online' => 1,
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.q', 'shooting')
            ->where('filters.sport', 'basketball')
            ->where('filters.online', true)
            ->has('coaches.data', 1)
            ->where('coaches.data.0.display_name', 'Online Basketball Coach'));
});

it('filters public coaches by province and city', function () {
    $this->withoutVite();

    Http::preventStrayRequests();
    Http::fake([
        '*/provinces/' => Http::response([
            ['code' => '072200000', 'name' => 'Cebu'],
            ['code' => '112400000', 'name' => 'Davao del Sur'],
        ]),
        '*/provinces/072200000/cities-municipalities/' => Http::response([
            ['code' => '072217000', 'name' => 'Cebu City'],
            ['code' => '072230000', 'name' => 'Mandaue City'],
        ]),
    ]);

    publishedCoachProfile([
        'slug' => 'coach-cebu',
        'display_name' => 'Cebu Coach',
        'location' => 'Cebu City, Cebu',
        'location_province_code' => '072200000',
        'location_province' => 'Cebu',
        'location_city_code' => '072217000',
        'location_city' => 'Cebu City',
    ]);

    publishedCoachProfile([
        'slug' => 'coach-mandaue',
        'display_name' => 'Mandaue Coach',
        'location' => 'Mandaue City, Cebu',
        'location_province_code' => '072200000',
        'location_province' => 'Cebu',
        'location_city_code' => '072230000',
        'location_city' => 'Mandaue City',
    ]);

    publishedCoachProfile([
        'slug' => 'coach-davao',
        'display_name' => 'Davao Coach',
        'location' => 'Davao City, Davao del Sur',
        'location_province_code' => '112400000',
        'location_province' => 'Davao del Sur',
        'location_city_code' => '112402000',
        'location_city' => 'Davao City',
    ]);

    $this->get(route('coaches.index', ['province' => '072200000']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.province', '072200000')
            ->has('coaches.data', 2));

    $this->get(route('coaches.index', ['province' => '072200000', 'city' => '072230000']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.city', '072230000')
            ->has('coaches.data', 1)
            ->where('coaches.data.0.display_name', 'Mandaue Coach'));
});

it('matches legacy free-text locations when filtering by province', function () {
    $this->withoutVite();

    Http::preventStrayRequests();
    Http::fake([
        '*/provinces/' => Http::response([['code' => '072200000', 'name' => 'Cebu']]),
    ]);

    publishedCoachProfile([
        'slug' => 'coach-legacy',
        'display_name' => 'Legacy Coach',
        'location' => 'Talisay City, Cebu',
        'location_province_code' => null,
    ]);

    $this->get(route('coaches.index', ['province' => '072200000']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('coaches.data', 1)
            ->where('coaches.data.0.display_name', 'Legacy Coach'));
});

it('shows a published coach public profile', function () {    $this->withoutVite();

    $sport = Sport::factory()->create(['name' => 'Tennis', 'slug' => 'tennis']);
    publishedCoachProfile([
        'slug' => 'coach-serena',
        'display_name' => 'Coach Serena',
        'headline' => 'Tennis footwork coach',
        'phone' => '555-3333',
    ], $sport);

    $this->get(route('coaches.show', 'coach-serena'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('coaches/show')
            ->where('coach.display_name', 'Coach Serena')
            ->where('coach.sports.0.name', 'Tennis')
            ->has('coach.services', 1));
});

it('hides draft and suspended coach profiles from public pages', function () {
    $this->withoutVite();

    $draftCoach = User::factory()->coach()->create();
    CoachProfile::factory()->for($draftCoach)->create([
        'slug' => 'draft-coach',
        'display_name' => 'Draft Coach',
        'status' => CoachProfileStatus::Draft,
        'published_at' => null,
    ]);

    $suspendedCoach = User::factory()->coach()->suspended()->create();
    CoachProfile::factory()->for($suspendedCoach)->published()->create([
        'slug' => 'suspended-coach',
        'display_name' => 'Suspended Coach',
    ]);

    $this->get(route('coaches.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('coaches.data', 0));

    $this->get(route('coaches.show', 'draft-coach'))->assertNotFound();
    $this->get(route('coaches.show', 'suspended-coach'))->assertNotFound();
});

it('hides unverified coach profiles from public pages', function () {
    $this->withoutVite();

    $coach = User::factory()->coach()->unverified()->create();
    CoachProfile::factory()->for($coach)->published()->create([
        'slug' => 'unverified-coach',
        'display_name' => 'Unverified Coach',
    ]);

    $this->get(route('coaches.show', 'unverified-coach'))->assertNotFound();
});