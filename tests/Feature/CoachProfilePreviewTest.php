<?php

use App\Enums\CoachProfileStatus;
use App\Models\CoachProfile;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('lets a coach preview their own draft profile even though it is not publicly visible yet', function () {
    $this->withoutVite();

    $coach = User::factory()->coach()->create();
    $profile = CoachProfile::factory()->for($coach)->create([
        'slug' => 'preview-me',
        'status' => CoachProfileStatus::Draft,
        'published_at' => null,
    ]);

    // The real public route 404s on a draft profile.
    $this->get(route('coaches.show', $profile->slug))->assertNotFound();

    $this->actingAs($coach)
        ->get(route('coach.profile.preview'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('coaches/show')
            ->where('preview', true)
            ->where('coach.display_name', $profile->display_name));
});

it('lets a coach preview their own published profile too', function () {
    $this->withoutVite();

    $coach = User::factory()->coach()->create();
    CoachProfile::factory()->for($coach)->published()->create(['slug' => 'preview-published']);

    $this->actingAs($coach)
        ->get(route('coach.profile.preview'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('coaches/show')->where('preview', true));
});

it('does not let an admin use the coach preview route', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('coach.profile.preview'))
        ->assertForbidden();
});

it('requires authentication to preview a coach profile', function () {
    $this->get(route('coach.profile.preview'))->assertRedirect(route('login'));
});
