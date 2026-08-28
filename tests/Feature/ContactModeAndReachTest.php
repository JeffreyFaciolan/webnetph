<?php

use App\Enums\BookingMode;
use App\Models\CoachProfile;
use App\Models\CoachProfileDailyStat;
use App\Models\User;

function contactCoachProfile(array $attributes = []): CoachProfile
{
    [, $profile] = bookableCoachProfile();

    $profile->update(['booking_mode' => BookingMode::Contact, ...$attributes]);

    $profile->contacts()->createMany([
        ['type' => 'phone', 'value' => '0917 000 0000', 'sort_order' => 0],
        ['type' => 'messenger', 'value' => 'm.me/demo-coach', 'sort_order' => 1],
    ]);

    return $profile->refresh();
}

it('shows contact details instead of the booking form for contact-mode coaches', function () {
    $this->withoutVite();

    $profile = contactCoachProfile();

    $this->get(route('coaches.show', $profile->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('acceptsBookings', false)
            ->where('contactChannels.0.type', 'phone')
            ->where('contactChannels.0.value', '0917 000 0000')
            ->where('contactChannels.1.type', 'messenger')
            ->where('contactChannels.1.value', 'm.me/demo-coach')
            ->where('openDays', []));
});

it('still offers booking slots for booking-mode coaches', function () {
    $this->withoutVite();

    [, $profile] = bookableCoachProfile();

    $this->get(route('coaches.show', $profile->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('acceptsBookings', true)
            ->has('openDays.0.slots'));
});

it('rejects booking requests sent to a contact-only coach', function () {
    $profile = contactCoachProfile();
    $service = $profile->services()->first();

    $this->post(route('coaches.bookings.store', $profile->slug), [
        'coach_service_id' => $service->id,
        'starts_at' => now()->addDays(3)->setTime(10, 0)->format('Y-m-d\TH:i'),
        'guest_name' => 'Jamie Guest',
        'guest_email' => 'jamie@example.com',
    ])->assertSessionHasErrors('booking');

    expect($profile->bookings()->count())->toBe(0);
});

it('counts a profile view once per visitor per day', function () {
    $this->withoutVite();

    $profile = contactCoachProfile();

    $this->get(route('coaches.show', $profile->slug))->assertOk();
    $this->get(route('coaches.show', $profile->slug))->assertOk();

    $stat = CoachProfileDailyStat::query()
        ->where('coach_profile_id', $profile->id)
        ->whereDate('date', now()->toDateString())
        ->first();

    expect($stat->views)->toBe(1);
});

it('records a view and a contact reveal for the same coach on the same day without colliding', function () {
    // Regression test: the `date` column is cast as 'date', but Eloquent
    // still writes it with a time component, so a naive
    // firstOrCreate(['date' => Y-m-d]) never finds the row it just
    // inserted and throws trying to insert it again — see
    // ProfileAnalytics::findOrCreateTodaysStat().
    $this->withoutVite();

    $profile = contactCoachProfile();

    $this->get(route('coaches.show', $profile->slug))->assertOk();
    $this->postJson(route('coaches.contact', $profile->slug))->assertOk();

    $stat = CoachProfileDailyStat::query()
        ->where('coach_profile_id', $profile->id)
        ->whereDate('date', now()->toDateString())
        ->first();

    expect($stat->views)->toBe(1)
        ->and($stat->contact_reveals)->toBe(1);
});

it('counts contact reveals and returns the channels', function () {
    $profile = contactCoachProfile();

    $this->postJson(route('coaches.contact', $profile->slug))
        ->assertOk()
        ->assertJsonPath('data.0.type', 'phone')
        ->assertJsonPath('data.0.value', '0917 000 0000');

    $this->postJson(route('coaches.contact', $profile->slug))->assertOk();

    $stat = CoachProfileDailyStat::query()->where('coach_profile_id', $profile->id)->first();

    expect($stat->contact_reveals)->toBe(1);
});

it('does not count the coach viewing their own profile', function () {
    $this->withoutVite();

    $profile = contactCoachProfile();

    $this->actingAs($profile->user)
        ->get(route('coaches.show', $profile->slug))
        ->assertOk();

    expect(CoachProfileDailyStat::query()->where('coach_profile_id', $profile->id)->exists())->toBeFalse();
});

it('reports profile reach on the coach dashboard', function () {
    $this->withoutVite();

    $profile = contactCoachProfile();

    CoachProfileDailyStat::query()->create([
        'coach_profile_id' => $profile->id,
        'date' => now()->subDays(2)->toDateString(),
        'views' => 40,
        'contact_reveals' => 10,
    ]);

    $this->actingAs($profile->user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('reach.views', 40)
            ->where('reach.contacts', 10));
});

it('requires a contact method before publishing a contact-only profile', function () {
    $coach = User::factory()->coach()->create();
    CoachProfile::factory()->for($coach)->create(['booking_mode' => BookingMode::Contact]);

    $this->actingAs($coach)
        ->put(route('coach.profile.update'), [
            'display_name' => 'No Contact Coach',
            'slug' => 'no-contact-coach',
            'headline' => 'Coach without contact details',
            'bio' => 'A bio long enough to pass validation.',
            'location' => 'Cebu City, Cebu',
            'booking_mode' => 'contact',
            'sport_ids' => [],
            'services' => [],
            'publish' => true,
        ])
        ->assertSessionHasErrors('contacts');
});

it('hides a contact marked not visible from the public profile and contact reveal', function () {
    $profile = contactCoachProfile();
    $profile->contacts()->create(['type' => 'whatsapp', 'value' => '0917 999 9999', 'sort_order' => 2, 'is_visible' => false]);

    $this->withoutVite()
        ->get(route('coaches.show', $profile->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('contactChannels', 2));

    $this->postJson(route('coaches.contact', $profile->slug))
        ->assertOk()
        ->assertJsonCount(2, 'data');
});

it('a contact-only profile cannot publish when its only contact is hidden', function () {
    $coach = User::factory()->coach()->create();
    CoachProfile::factory()->for($coach)->create(['booking_mode' => BookingMode::Contact]);

    $this->actingAs($coach)
        ->put(route('coach.profile.update'), [
            'display_name' => 'Hidden Contact Coach',
            'slug' => 'hidden-contact-coach',
            'headline' => 'Coach with a hidden contact',
            'bio' => 'A bio long enough to pass validation.',
            'location' => 'Cebu City, Cebu',
            'booking_mode' => 'contact',
            'contacts' => [
                ['type' => 'phone', 'value' => '0917 000 0000', 'is_visible' => false],
            ],
            'sport_ids' => [],
            'services' => [],
            'publish' => true,
        ])
        ->assertSessionHasErrors('contacts');
});
