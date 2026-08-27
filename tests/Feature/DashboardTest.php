<?php

use App\Enums\BookingStatus;
use App\Enums\CoachProfileStatus;
use App\Enums\UserStatus;
use App\Models\Booking;
use App\Models\CoachProfile;
use App\Models\CoachService;
use App\Models\ContentPage;
use App\Models\OjtInquiry;
use App\Models\Sport;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $this->get('/dashboard')->assertRedirect('/login');
});

test('authenticated coaches can visit the dashboard without super admin data', function () {
    $this->withoutVite();

    $coach = User::factory()->coach()->create();
    CoachProfile::factory()->for($coach)->create([
        'display_name' => 'Coach Dashboard',
        'status' => CoachProfileStatus::Draft,
    ]);

    $this->actingAs($coach)
        ->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('isCoach', true)
            ->where('isAdmin', false)
            ->where('profile.display_name', 'Coach Dashboard')
            ->where('superAdmin', null));
});

test('admin dashboard includes super admin operations metrics', function () {
    $this->withoutVite();

    $admin = User::factory()->admin()->create();
    $coach = User::factory()->coach()->create();
    $suspendedCoach = User::factory()->coach()->suspended()->create();

    $profile = CoachProfile::factory()->for($coach)->published()->create([
        'display_name' => 'Published Coach',
    ]);
    CoachProfile::factory()->for($suspendedCoach)->create([
        'display_name' => 'Draft Coach',
        'status' => CoachProfileStatus::Draft,
        'published_at' => null,
    ]);

    Sport::factory()->create();
    $service = CoachService::factory()->for($profile)->create(['is_active' => true]);
    Booking::factory()->for($profile)->for($service, 'coachService')->create([
        'status' => BookingStatus::Pending,
        'starts_at' => now()->addDay(),
        'ends_at' => now()->addDay()->addHour(),
    ]);
    ContentPage::query()->create([
        'title' => 'Dashboard Page',
        'slug' => 'dashboard-page',
        'nav_label' => 'Dashboard Page',
        'sort_order' => 1,
        'is_published' => true,
        'published_at' => now(),
    ]);
    OjtInquiry::query()->create([
        'full_name' => 'Jamie Guest',
        'email' => 'jamie@example.com',
        'status' => OjtInquiry::STATUS_PENDING,
    ]);

    $this->actingAs($admin)
        ->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('isAdmin', true)
            ->where('superAdmin.summary.totalUsers', 3)
            ->where('superAdmin.summary.suspendedUsers', 1)
            ->where('superAdmin.summary.publishedProfiles', 1)
            ->where('superAdmin.summary.draftProfiles', 1)
            ->where('superAdmin.bookings.pending', 1)
            ->where('superAdmin.bookings.upcomingActive', 1)
            ->where('superAdmin.content.pendingInquiries', 1)
            ->has('superAdmin.recentBookings', 1)
            ->where('superAdmin.recentBookings.0.coach.display_name', 'Published Coach')
            ->has('superAdmin.recentCoaches', 2)
            ->has('superAdmin.actions'));
});