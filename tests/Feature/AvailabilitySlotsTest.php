<?php

use App\Enums\BookingStatus;
use App\Models\AppSetting;
use App\Models\CoachBlockedDate;
use App\Services\AvailabilityService;
use App\Support\PlatformSettings;
use Illuminate\Support\Carbon;

function slotValues(array $days, string $date): array
{
    $day = collect($days)->firstWhere('date', $date);

    return collect($day['slots'] ?? [])->pluck('value')->all();
}

it('expands weekly availability into bookable slots', function () {
    app(PlatformSettings::class)->put([
        AppSetting::KEY_BOOKING_MIN_NOTICE_HOURS => 0,
        AppSetting::KEY_BOOKING_MAX_ADVANCE_DAYS => 14,
    ]);

    $startsAt = nextBookableDateTime();
    [, $profile, $service] = bookableCoachProfile($startsAt);

    $days = app(AvailabilityService::class)->openDays($profile, $service);
    $slots = slotValues($days, $startsAt->toDateString());

    // 09:00-17:00 in 60 minute steps with a 60 minute service leaves 09:00 to 16:00.
    expect($slots)->toHaveCount(8)
        ->and($slots[0])->toBe($startsAt->copy()->setTime(9, 0)->format('Y-m-d\TH:i'))
        ->and(end($slots))->toBe($startsAt->copy()->setTime(16, 0)->format('Y-m-d\TH:i'));
});

it('omits slots that are already booked', function () {
    app(PlatformSettings::class)->put([AppSetting::KEY_BOOKING_MIN_NOTICE_HOURS => 0]);

    $startsAt = nextBookableDateTime();
    [, $profile, $service] = bookableCoachProfile($startsAt);

    $taken = $startsAt->copy()->setTime(10, 0);

    $profile->bookings()->create([
        'coach_service_id' => $service->id,
        'public_token' => 'slot-token-'.uniqid(),
        'guest_name' => 'Existing Guest',
        'guest_email' => 'existing@example.com',
        'starts_at' => $taken,
        'ends_at' => $taken->copy()->addHour(),
        'status' => BookingStatus::Confirmed,
    ]);

    $slots = slotValues(app(AvailabilityService::class)->openDays($profile, $service), $startsAt->toDateString());

    expect($slots)->not->toContain($taken->format('Y-m-d\TH:i'))
        ->and($slots)->toHaveCount(7);
});

it('omits blocked dates entirely', function () {
    app(PlatformSettings::class)->put([AppSetting::KEY_BOOKING_MIN_NOTICE_HOURS => 0]);

    $startsAt = nextBookableDateTime();
    [, $profile, $service] = bookableCoachProfile($startsAt);

    CoachBlockedDate::query()->create([
        'coach_profile_id' => $profile->id,
        'blocked_date' => $startsAt->toDateString(),
    ]);

    $days = app(AvailabilityService::class)->openDays($profile, $service);

    expect(collect($days)->firstWhere('date', $startsAt->toDateString()))->toBeNull();
});

it('respects the minimum notice window', function () {
    Carbon::setTestNow(nextBookableDateTime()->copy()->setTime(6, 0));

    app(PlatformSettings::class)->put([AppSetting::KEY_BOOKING_MIN_NOTICE_HOURS => 6]);

    $today = now()->copy();
    [, $profile, $service] = bookableCoachProfile($today);

    $slots = slotValues(app(AvailabilityService::class)->openDays($profile, $service), $today->toDateString());

    // Now is 06:00 with 6 hours notice, so nothing before noon should be offered.
    expect($slots)->not->toContain($today->copy()->setTime(9, 0)->format('Y-m-d\TH:i'))
        ->and($slots[0])->toBe($today->copy()->setTime(12, 0)->format('Y-m-d\TH:i'));

    Carbon::setTestNow();
});

it('serves slots over the public endpoint', function () {
    app(PlatformSettings::class)->put([AppSetting::KEY_BOOKING_MIN_NOTICE_HOURS => 0]);

    $startsAt = nextBookableDateTime();
    [, $profile, $service] = bookableCoachProfile($startsAt);

    $response = $this->getJson(route('coaches.slots', ['slug' => $profile->slug, 'service_id' => $service->id]))
        ->assertOk()
        ->assertJsonStructure(['data' => [['date', 'label', 'slots' => [['value', 'label']]]]]);

    // Availability was created for the weekday of $startsAt, so every open day matches it.
    foreach ($response->json('data') as $day) {
        expect(Carbon::parse($day['date'])->dayOfWeek)->toBe($startsAt->dayOfWeek);
    }
});

it('ships the first service slots with the profile page', function () {
    $this->withoutVite();

    app(PlatformSettings::class)->put([AppSetting::KEY_BOOKING_MIN_NOTICE_HOURS => 0]);

    $startsAt = nextBookableDateTime();
    [, $profile] = bookableCoachProfile($startsAt);

    $this->get(route('coaches.show', $profile->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('openDays.0.slots'));
});
