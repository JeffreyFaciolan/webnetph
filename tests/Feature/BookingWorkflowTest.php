<?php

use App\Enums\BookingMode;
use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\CoachAvailability;
use App\Models\CoachBlockedDate;
use App\Models\CoachProfile;
use App\Models\CoachService;
use App\Models\Sport;
use App\Models\User;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;

function bookableCoachProfile(?Carbon $startsAt = null): array
{
    $startsAt ??= nextBookableDateTime();
    $coach = User::factory()->coach()->create();
    $profile = CoachProfile::factory()
        ->for($coach)
        ->published()
        ->create([
            'slug' => fake()->unique()->slug(),
            'display_name' => 'Coach Booking',
            'booking_mode' => BookingMode::Booking,
        ]);

    $sport = Sport::factory()->create();
    $profile->sports()->sync([$sport->id]);

    $service = CoachService::factory()->for($profile)->create([
        'name' => 'Private Session',
        'duration_minutes' => 60,
        'price' => 95,
        'is_active' => true,
    ]);

    CoachAvailability::factory()->for($profile)->create([
        'weekday' => $startsAt->dayOfWeek,
        'starts_at' => '09:00:00',
        'ends_at' => '17:00:00',
        'slot_interval_minutes' => 60,
        'is_active' => true,
    ]);

    return [$coach, $profile, $service, $startsAt];
}

function nextBookableDateTime(int $weekday = 1, int $hour = 10): Carbon
{
    $date = now()->copy();
    $daysUntil = ($weekday - $date->dayOfWeek + 7) % 7;

    if ($daysUntil === 0 || $date->hour >= $hour) {
        $daysUntil += 7;
    }

    return $date->addDays($daysUntil)->setTime($hour, 0, 0);
}

it('allows guests to request an available coach service booking', function () {
    [$coach, $profile, $service, $startsAt] = bookableCoachProfile();

    $response = $this->post(route('coaches.bookings.store', $profile->slug), [
        'coach_service_id' => $service->id,
        'starts_at' => $startsAt->format('Y-m-d\TH:i'),
        'guest_name' => 'Jamie Guest',
        'guest_email' => 'jamie@example.com',
        'guest_phone' => '555-9999',
        'notes' => 'I want to work on footwork.',
    ]);

    $booking = Booking::query()->firstOrFail();

    $response
        ->assertRedirect(route('bookings.manage.show', $booking->public_token, absolute: false))
        ->assertSessionHasNoErrors();

    expect($booking->coach_profile_id)->toBe($profile->id)
        ->and($booking->coach_service_id)->toBe($service->id)
        ->and($booking->status)->toBe(BookingStatus::Pending)
        ->and($booking->starts_at->equalTo($startsAt))->toBeTrue()
        ->and($booking->ends_at->equalTo($startsAt->copy()->addHour()))->toBeTrue()
        ->and($booking->statusLogs)->toHaveCount(1);
});

it('rejects bookings outside availability and on blocked dates', function () {
    [$coach, $profile, $service, $startsAt] = bookableCoachProfile();

    $this->post(route('coaches.bookings.store', $profile->slug), [
        'coach_service_id' => $service->id,
        'starts_at' => $startsAt->copy()->setTime(20, 0)->format('Y-m-d\TH:i'),
        'guest_name' => 'Late Guest',
        'guest_email' => 'late@example.com',
    ])->assertSessionHasErrors(['starts_at']);

    CoachBlockedDate::factory()->for($profile)->create([
        'blocked_date' => $startsAt->toDateString(),
    ]);

    $this->post(route('coaches.bookings.store', $profile->slug), [
        'coach_service_id' => $service->id,
        'starts_at' => $startsAt->format('Y-m-d\TH:i'),
        'guest_name' => 'Blocked Guest',
        'guest_email' => 'blocked@example.com',
    ])->assertSessionHasErrors(['starts_at']);

    expect(Booking::query()->count())->toBe(0);
});

it('prevents overlapping active bookings', function () {
    [$coach, $profile, $service, $startsAt] = bookableCoachProfile();

    Booking::factory()->for($profile)->for($service, 'coachService')->create([
        'starts_at' => $startsAt,
        'ends_at' => $startsAt->copy()->addHour(),
        'status' => BookingStatus::Confirmed,
    ]);

    $this->post(route('coaches.bookings.store', $profile->slug), [
        'coach_service_id' => $service->id,
        'starts_at' => $startsAt->copy()->addMinutes(30)->format('Y-m-d\TH:i'),
        'guest_name' => 'Overlap Guest',
        'guest_email' => 'overlap@example.com',
    ])->assertSessionHasErrors(['starts_at']);

    expect(Booking::query()->count())->toBe(1);
});

it('shows and cancels a guest-managed booking by token', function () {
    $this->withoutVite();

    [$coach, $profile, $service, $startsAt] = bookableCoachProfile();
    $booking = Booking::factory()->for($profile)->for($service, 'coachService')->create([
        'starts_at' => $startsAt,
        'ends_at' => $startsAt->copy()->addHour(),
        'status' => BookingStatus::Confirmed,
    ]);

    $this->get(route('bookings.manage.show', $booking->public_token))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('bookings/manage')
            ->where('booking.id', $booking->id)
            ->where('booking.coach_profile.display_name', $profile->display_name));

    $this->put(route('bookings.manage.cancel', $booking->public_token))
        ->assertRedirect(route('bookings.manage.show', $booking->public_token, absolute: false))
        ->assertSessionHasNoErrors();

    $booking->refresh();

    expect($booking->status)->toBe(BookingStatus::Cancelled)
        ->and($booking->cancelled_at)->not->toBeNull();
});

it('lets a coach manage their own booking status', function () {
    [$coach, $profile, $service, $startsAt] = bookableCoachProfile();
    $booking = Booking::factory()->for($profile)->for($service, 'coachService')->create([
        'starts_at' => $startsAt,
        'ends_at' => $startsAt->copy()->addHour(),
        'status' => BookingStatus::Pending,
    ]);

    $this->actingAs($coach)
        ->put(route('coach.bookings.status.update', $booking), [
            'status' => BookingStatus::Confirmed->value,
        ])
        ->assertRedirect(route('coach.bookings.index', absolute: false))
        ->assertSessionHasNoErrors();

    $booking->refresh();

    expect($booking->status)->toBe(BookingStatus::Confirmed)
        ->and($booking->confirmed_at)->not->toBeNull()
        ->and($booking->statusLogs()->count())->toBe(1);
});

it('does not let a coach manage another coach booking', function () {
    [$owner, $profile, $service, $startsAt] = bookableCoachProfile();
    [$otherCoach] = bookableCoachProfile(nextBookableDateTime(2));
    $booking = Booking::factory()->for($profile)->for($service, 'coachService')->create([
        'starts_at' => $startsAt,
        'ends_at' => $startsAt->copy()->addHour(),
        'status' => BookingStatus::Pending,
    ]);

    $this->actingAs($otherCoach)
        ->put(route('coach.bookings.status.update', $booking), [
            'status' => BookingStatus::Confirmed->value,
        ])
        ->assertForbidden();

    expect($booking->refresh()->status)->toBe(BookingStatus::Pending);
});

it('lets coaches update weekly availability and blocked dates', function () {
    [$coach] = bookableCoachProfile();

    $this->actingAs($coach)
        ->put(route('coach.availability.update'), [
            'availability' => [
                [
                    'weekday' => 1,
                    'starts_at' => '08:00',
                    'ends_at' => '12:00',
                    'slot_interval_minutes' => 30,
                    'is_active' => true,
                ],
            ],
            'blocked_dates' => [
                [
                    'blocked_date' => now()->addWeek()->toDateString(),
                    'reason' => 'Tournament day',
                ],
            ],
        ])
        ->assertRedirect(route('coach.availability.edit', absolute: false))
        ->assertSessionHasNoErrors();

    $profile = $coach->coachProfile()->firstOrFail();

    expect($profile->availability()->count())->toBe(1)
        ->and($profile->availability()->first()->slot_interval_minutes)->toBe(30)
        ->and($profile->blockedDates()->count())->toBe(1);
});