<?php

use App\Enums\BookingStatus;
use App\Models\AppSetting;
use App\Models\CmsRole;
use App\Models\PlatformPaymentMethod;
use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Support\PlatformSettings;
use Database\Seeders\CmsAccessSeeder;

beforeEach(function () {
    $this->seed(CmsAccessSeeder::class);
});

function platformAdmin(): User
{
    $adminRole = CmsRole::query()->where('slug', CmsRole::SLUG_ADMIN)->firstOrFail();

    return User::factory()->create(['cms_role_id' => $adminRole->id]);
}

function platformPayload(array $overrides = []): array
{
    return [
        'currency' => 'PHP',
        'locale' => 'en-PH',
        'timezone' => 'Asia/Manila',
        'date_format' => 'medium',
        'booking_min_notice_hours' => 12,
        'booking_max_advance_days' => 90,
        'booking_cancel_cutoff_hours' => 24,
        'coach_trial_days' => 30,
        'coach_grace_days' => 0,
        'review_auto_approve' => false,
        'review_flag_rating' => 2,
        ...$overrides,
    ];
}

it('exposes platform defaults to the frontend', function () {
    $this->withoutVite();

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('platform.currency', 'PHP')
            ->where('platform.timezone', 'Asia/Manila'));
});

it('lets an admin update currency and localization settings', function () {
    $admin = platformAdmin();

    $this->actingAs($admin)
        ->put(route('admin.settings.platform.update'), platformPayload([
            'currency' => 'aud',
            'locale' => 'en-AU',
            'timezone' => 'Australia/Perth',
            'date_format' => 'long',
        ]))
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $settings = app(PlatformSettings::class);

    expect($settings->currency())->toBe('AUD')
        ->and($settings->locale())->toBe('en-AU')
        ->and($settings->timezone())->toBe('Australia/Perth')
        ->and($settings->dateFormat())->toBe('long')
        ->and(AppSetting::value(AppSetting::KEY_CURRENCY))->toBe('AUD');
});

it('rejects invalid currency, timezone, and date format values', function () {
    $this->actingAs(platformAdmin())
        ->put(route('admin.settings.platform.update'), platformPayload([
            'currency' => 'PESOS',
            'timezone' => 'Middle/Earth',
            'date_format' => 'fancy',
            'review_flag_rating' => 9,
        ]))
        ->assertSessionHasErrors(['currency', 'timezone', 'date_format', 'review_flag_rating']);
});

it('blocks non-admins from changing platform settings', function () {
    $this->actingAs(User::factory()->create())
        ->put(route('admin.settings.platform.update'), platformPayload())
        ->assertForbidden();
});

it('enforces the configured minimum booking notice', function () {
    app(PlatformSettings::class)->put([AppSetting::KEY_BOOKING_MIN_NOTICE_HOURS => 48]);

    $startsAt = now()->addDay()->setTime(10, 0);
    [, $profile, $service] = bookableCoachProfile($startsAt);

    $this->post(route('coaches.bookings.store', $profile->slug), [
        'coach_service_id' => $service->id,
        'starts_at' => $startsAt->format('Y-m-d\TH:i'),
        'guest_name' => 'Guest Booker',
        'guest_email' => 'guest@example.com',
    ])->assertSessionHasErrors('starts_at');
});

it('blocks guest cancellation inside the cutoff window', function () {
    app(PlatformSettings::class)->put([AppSetting::KEY_BOOKING_CANCEL_CUTOFF_HOURS => 24]);

    [, $profile, $service] = bookableCoachProfile();

    $booking = $profile->bookings()->create([
        'coach_service_id' => $service->id,
        'public_token' => 'cutoff-token-'.uniqid(),
        'guest_name' => 'Guest Booker',
        'guest_email' => 'guest@example.com',
        'starts_at' => now()->addHours(3),
        'ends_at' => now()->addHours(4),
        'status' => BookingStatus::Confirmed,
    ]);

    $this->put(route('bookings.manage.cancel', $booking->public_token))
        ->assertSessionHasErrors('booking');

    expect($booking->refresh()->status)->toBe(BookingStatus::Confirmed);
});

it('uses the configured trial length for new coach registrations', function () {
    app(PlatformSettings::class)->put([AppSetting::KEY_COACH_TRIAL_DAYS => 7]);

    $this->post(route('register'), [
        'name' => 'Trial Coach',
        'email' => 'trial-coach@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'terms' => true,
    ])->assertSessionHasNoErrors();

    $profile = User::query()->where('email', 'trial-coach@example.com')->firstOrFail()->coachProfile;

    expect($profile->trial_started_at->diffInDays($profile->trial_ends_at))->toEqual(7);
});

it('lets an admin manage subscription plans', function () {
    $admin = platformAdmin();

    $this->actingAs($admin)
        ->post(route('admin.plans.store'), [
            'name' => 'Quarterly',
            'price' => 2400,
            'duration_days' => 90,
            'is_active' => true,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $plan = SubscriptionPlan::query()->where('slug', 'quarterly')->firstOrFail();

    expect($plan->duration_days)->toBe(90);

    $this->actingAs($admin)
        ->put(route('admin.plans.update', $plan), [
            'name' => 'Quarterly',
            'slug' => 'quarterly',
            'price' => 2600,
            'duration_days' => 90,
            'is_active' => false,
        ])
        ->assertSessionHasNoErrors();

    expect($plan->refresh()->is_active)->toBeFalse()
        ->and((float) $plan->price)->toBe(2600.0);

    $this->actingAs($admin)
        ->delete(route('admin.plans.destroy', $plan))
        ->assertSessionHasNoErrors();

    expect(SubscriptionPlan::query()->whereKey($plan->id)->exists())->toBeFalse();
});

it('lets an admin manage payment methods', function () {
    $admin = platformAdmin();

    $this->actingAs($admin)
        ->post(route('admin.payment-methods.store'), [
            'name' => 'GCash',
            'account_name' => 'Sports Coach Platform',
            'account_number' => '0917-000-0000',
            'is_active' => true,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $method = PlatformPaymentMethod::query()->where('slug', 'gcash')->firstOrFail();

    expect($method->account_name)->toBe('Sports Coach Platform');

    $this->actingAs($admin)
        ->delete(route('admin.payment-methods.destroy', $method))
        ->assertSessionHasNoErrors();

    expect(PlatformPaymentMethod::query()->whereKey($method->id)->exists())->toBeFalse();
});

it('blocks non-admins from managing plans and payment methods', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get(route('admin.plans.index'))->assertForbidden();
    $this->actingAs($user)->get(route('admin.payment-methods.index'))->assertForbidden();
});
