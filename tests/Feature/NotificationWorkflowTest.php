<?php

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Models\AppSetting;
use App\Models\CmsRole;
use App\Models\CoachPayment;
use App\Models\CoachProfile;
use App\Models\CoachSubscription;
use App\Models\PlatformPaymentMethod;
use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Notifications\BookingCancelledByGuest;
use App\Notifications\BookingRequestReceived;
use App\Notifications\BookingStatusChanged;
use App\Notifications\NewBookingRequest;
use App\Notifications\PaymentProofSubmitted;
use App\Notifications\PaymentReviewed;
use App\Notifications\ReviewInvitation;
use App\Notifications\SubscriptionExpiring;
use App\Services\BookingService;
use App\Services\SubscriptionService;
use Illuminate\Http\UploadedFile;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;

it('emails the guest and the coach when a booking is requested', function () {
    Notification::fake();

    [$coach, $profile, $service, $startsAt] = bookableCoachProfile();

    $this->post(route('coaches.bookings.store', $profile->slug), [
        'coach_service_id' => $service->id,
        'starts_at' => $startsAt->format('Y-m-d\TH:i'),
        'guest_name' => 'Jamie Guest',
        'guest_email' => 'jamie@example.com',
    ])->assertSessionHasNoErrors();

    Notification::assertSentTo(
        new AnonymousNotifiable,
        BookingRequestReceived::class,
        fn ($notification, $channels, $notifiable) => $notifiable->routes['mail'] === 'jamie@example.com',
    );

    Notification::assertSentTo($coach, NewBookingRequest::class);
});

it('emails the guest when the coach changes the booking status', function () {
    Notification::fake();

    [$coach, $profile, $service, $startsAt] = bookableCoachProfile();

    $booking = $profile->bookings()->create([
        'coach_service_id' => $service->id,
        'public_token' => 'status-token-'.uniqid(),
        'guest_name' => 'Jamie Guest',
        'guest_email' => 'jamie@example.com',
        'starts_at' => $startsAt,
        'ends_at' => $startsAt->copy()->addHour(),
        'status' => BookingStatus::Pending,
    ]);

    app(BookingService::class)->transition($booking, BookingStatus::Confirmed, $coach, 'See you there.');

    Notification::assertSentTo(
        new AnonymousNotifiable,
        BookingStatusChanged::class,
        fn ($notification, $channels, $notifiable) => $notifiable->routes['mail'] === 'jamie@example.com',
    );
});

it('emails the coach when a guest cancels their own booking', function () {
    Notification::fake();

    [$coach, $profile, $service] = bookableCoachProfile();

    $booking = $profile->bookings()->create([
        'coach_service_id' => $service->id,
        'public_token' => 'cancel-token-'.uniqid(),
        'guest_name' => 'Jamie Guest',
        'guest_email' => 'jamie@example.com',
        'starts_at' => now()->addDays(10),
        'ends_at' => now()->addDays(10)->addHour(),
        'status' => BookingStatus::Confirmed,
    ]);

    $this->put(route('bookings.manage.cancel', $booking->public_token))
        ->assertSessionHasNoErrors();

    Notification::assertSentTo($coach, BookingCancelledByGuest::class);
});

it('emails a review invitation when a booking is completed', function () {
    Notification::fake();

    [$coach, $profile, $service] = bookableCoachProfile();

    $booking = $profile->bookings()->create([
        'coach_service_id' => $service->id,
        'public_token' => 'review-token-'.uniqid(),
        'guest_name' => 'Jamie Guest',
        'guest_email' => 'jamie@example.com',
        'starts_at' => now()->subDay(),
        'ends_at' => now()->subDay()->addHour(),
        'status' => BookingStatus::Confirmed,
    ]);

    app(BookingService::class)->transition($booking, BookingStatus::Completed, $coach);

    Notification::assertSentTo(
        new AnonymousNotifiable,
        ReviewInvitation::class,
        fn ($notification, $channels, $notifiable) => $notifiable->routes['mail'] === 'jamie@example.com',
    );
});

it('alerts the admin inbox when a coach submits a payment proof', function () {
    Notification::fake();
    Storage::fake('local');

    AppSetting::setValue(AppSetting::KEY_INQUIRY_ADMIN_EMAIL, 'billing@example.com');

    [, $profile] = bookableCoachProfile();
    $plan = SubscriptionPlan::factory()->create(['is_active' => true, 'duration_days' => 30, 'price' => 499]);
    $method = PlatformPaymentMethod::factory()->create(['is_active' => true]);

    app(SubscriptionService::class)->submitPayment(
        $profile,
        [
            'subscription_plan_id' => $plan->id,
            'platform_payment_method_id' => $method->id,
            'amount' => 499,
        ],
        UploadedFile::fake()->image('proof.jpg'),
    );

    Notification::assertSentTo(
        new AnonymousNotifiable,
        PaymentProofSubmitted::class,
        fn ($notification, $channels, $notifiable) => $notifiable->routes['mail'] === 'billing@example.com',
    );
});

it('emails the coach when their payment is approved or rejected', function () {
    Notification::fake();
    Storage::fake('local');

    $adminRole = CmsRole::query()->where('slug', CmsRole::SLUG_ADMIN)->first()
        ?? CmsRole::query()->create(['name' => 'Admin', 'slug' => CmsRole::SLUG_ADMIN, 'is_system' => true]);
    $admin = User::factory()->create(['cms_role_id' => $adminRole->id]);

    [$coach, $profile] = bookableCoachProfile();
    $plan = SubscriptionPlan::factory()->create(['is_active' => true, 'duration_days' => 30, 'price' => 499]);
    $method = PlatformPaymentMethod::factory()->create(['is_active' => true]);

    $payment = app(SubscriptionService::class)->submitPayment(
        $profile,
        [
            'subscription_plan_id' => $plan->id,
            'platform_payment_method_id' => $method->id,
            'amount' => 499,
        ],
        UploadedFile::fake()->image('proof.jpg'),
    );

    app(SubscriptionService::class)->moderatePayment($payment, PaymentStatus::Approved, $admin);

    Notification::assertSentTo($coach, PaymentReviewed::class);
    expect(CoachPayment::query()->whereKey($payment->id)->value('status'))->toBe(PaymentStatus::Approved);
});

it('sends trial expiry alerts once per milestone', function () {
    Notification::fake();

    $coach = User::factory()->coach()->create();
    $profile = CoachProfile::factory()->for($coach)->create([
        'trial_ends_at' => now()->addDays(3)->addHours(2),
    ]);

    $this->artisan('coaches:send-expiry-alerts')->assertSuccessful();
    Notification::assertSentToTimes($coach, SubscriptionExpiring::class, 1);

    $this->artisan('coaches:send-expiry-alerts')->assertSuccessful();
    Notification::assertSentToTimes($coach, SubscriptionExpiring::class, 1);

    expect($profile->refresh()->expiry_alert_days)->toBe(3);
});

it('prefers the paid subscription window over the trial when alerting', function () {
    Notification::fake();

    $coach = User::factory()->coach()->create();
    $profile = CoachProfile::factory()->for($coach)->create([
        'trial_ends_at' => now()->subDays(20),
    ]);

    CoachSubscription::factory()->for($profile)->create([
        'starts_at' => now()->subDays(20),
        'ends_at' => now()->addDay()->addHours(2),
    ]);

    $this->artisan('coaches:send-expiry-alerts')->assertSuccessful();

    Notification::assertSentTo($coach, SubscriptionExpiring::class);
    expect($profile->refresh()->expiry_alert_days)->toBe(1);
});

it('ignores coaches who lapsed a long time ago', function () {
    Notification::fake();

    $coach = User::factory()->coach()->create();
    CoachProfile::factory()->for($coach)->create([
        'trial_ends_at' => now()->subMonths(6),
    ]);

    $this->artisan('coaches:send-expiry-alerts')->assertSuccessful();

    Notification::assertNothingSentTo($coach);
});
