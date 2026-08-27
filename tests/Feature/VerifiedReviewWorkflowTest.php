<?php

use App\Enums\BookingStatus;
use App\Enums\ReviewStatus;
use App\Models\Booking;
use App\Models\CoachProfile;
use App\Models\CoachReview;
use App\Models\CoachService;
use App\Models\Sport;
use App\Models\User;
use App\Services\BookingService;
use App\Services\ReviewService;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;

function reviewWorkflowCoachProfile(): array
{
    $coach = User::factory()->coach()->create();
    $profile = CoachProfile::factory()
        ->for($coach)
        ->published()
        ->create([
            'slug' => fake()->unique()->slug(),
            'display_name' => 'Coach Reviews',
        ]);

    $sport = Sport::factory()->create();
    $profile->sports()->sync([$sport->id]);

    $service = CoachService::factory()->for($profile)->create([
        'name' => 'Private Review Session',
        'duration_minutes' => 60,
        'price' => 85,
        'is_active' => true,
    ]);

    return [$coach, $profile, $service];
}

function reviewWorkflowBooking(?Carbon $startsAt = null): array
{
    [$coach, $profile, $service] = reviewWorkflowCoachProfile();
    $startsAt ??= now()->subDays(2)->setTime(10, 0, 0);

    $booking = Booking::factory()->for($profile)->for($service, 'coachService')->create([
        'guest_name' => 'Riley Reviewer',
        'guest_email' => 'riley@example.com',
        'starts_at' => $startsAt,
        'ends_at' => $startsAt->copy()->addHour(),
        'status' => BookingStatus::Confirmed,
    ]);

    return [$coach, $profile, $service, $booking];
}

function submittedReview(): array
{
    [$coach, $profile, $service, $booking] = reviewWorkflowBooking();

    app(BookingService::class)->transition($booking, BookingStatus::Completed, $coach);

    $review = $booking->refresh()->review()->firstOrFail();
    app(ReviewService::class)->submit($review, [
        'rating' => 5,
        'title' => 'Excellent session',
        'body' => 'The session was practical, focused, and easy to follow.',
    ]);

    return [$coach, $profile, $service, $booking->refresh(), $review->refresh()];
}

it('creates one review invitation when a booking is completed', function () {
    [$coach, $profile, $service, $booking] = reviewWorkflowBooking();

    app(BookingService::class)->transition($booking, BookingStatus::Completed, $coach);

    $review = $booking->refresh()->review()->first();

    expect($review)->not->toBeNull()
        ->and($review->coach_profile_id)->toBe($profile->id)
        ->and($review->coach_service_id)->toBe($service->id)
        ->and($review->reviewer_email)->toBe('riley@example.com')
        ->and($review->public_token)->not->toBeEmpty()
        ->and(CoachReview::query()->count())->toBe(1);

    app(ReviewService::class)->inviteForBooking($booking->refresh());

    expect(CoachReview::query()->count())->toBe(1);
});

it('rejects review invitations for bookings that are not completed', function () {
    [$coach, $profile, $service, $booking] = reviewWorkflowBooking();

    app(ReviewService::class)->inviteForBooking($booking);
})->throws(ValidationException::class);

it('lets a guest submit a token review only once', function () {
    $this->withoutVite();

    [$coach, $profile, $service, $booking] = reviewWorkflowBooking();
    app(BookingService::class)->transition($booking, BookingStatus::Completed, $coach);

    $review = $booking->refresh()->review()->firstOrFail();

    $this->get(route('reviews.show', $review->public_token))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('reviews/show')
            ->where('review.id', $review->id)
            ->where('review.coach_profile.display_name', $profile->display_name));

    $this->post(route('reviews.store', $review->public_token), [
        'rating' => 5,
        'title' => 'Helpful coach',
        'body' => 'The session gave me clear next steps for practice.',
    ])
        ->assertRedirect(route('reviews.show', $review->public_token, absolute: false))
        ->assertSessionHasNoErrors();

    $review->refresh();

    expect($review->rating)->toBe(5)
        ->and($review->status)->toBe(ReviewStatus::Pending)
        ->and($review->submitted_at)->not->toBeNull();

    $this->post(route('reviews.store', $review->public_token), [
        'rating' => 4,
        'body' => 'Trying to submit again.',
    ])->assertSessionHasErrors(['review']);
});

it('lets a coach reply to their own submitted review only', function () {
    [$coach, $profile, $service, $booking, $review] = submittedReview();
    [$otherCoach] = reviewWorkflowCoachProfile();

    $this->actingAs($otherCoach)
        ->put(route('coach.reviews.reply', $review), [
            'coach_reply' => 'This is not my review.',
        ])
        ->assertForbidden();

    $this->actingAs($coach)
        ->put(route('coach.reviews.reply', $review), [
            'coach_reply' => 'Thanks for training with me.',
        ])
        ->assertRedirect(route('coach.reviews.index', absolute: false))
        ->assertSessionHasNoErrors();

    expect($review->refresh()->coach_reply)->toBe('Thanks for training with me.')
        ->and($review->coach_replied_at)->not->toBeNull();
});

it('lets admins moderate reviews and only approved reviews appear publicly', function () {
    $this->withoutVite();

    [$coach, $profile, $service, $booking, $review] = submittedReview();
    $hiddenReview = CoachReview::factory()
        ->for($profile)
        ->for($service, 'coachService')
        ->for(Booking::factory()->for($profile)->for($service, 'coachService')->create([
            'status' => BookingStatus::Completed,
            'completed_at' => now(),
        ]))
        ->create([
            'reviewer_name' => 'Hidden Guest',
            'rating' => 2,
            'title' => 'Should not show',
            'body' => 'This review should not be public.',
            'submitted_at' => now(),
            'status' => ReviewStatus::Pending,
        ]);

    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->put(route('admin.reviews.update', $review), [
            'status' => ReviewStatus::Approved->value,
            'moderation_notes' => 'Looks good.',
        ])
        ->assertRedirect(route('admin.reviews.index', absolute: false))
        ->assertSessionHasNoErrors();

    $this->actingAs($admin)
        ->put(route('admin.reviews.update', $hiddenReview), [
            'status' => ReviewStatus::Hidden->value,
            'moderation_notes' => 'Needs follow-up.',
        ])
        ->assertSessionHasNoErrors();

    expect($review->refresh()->status)->toBe(ReviewStatus::Approved)
        ->and($review->approved_at)->not->toBeNull()
        ->and($hiddenReview->refresh()->status)->toBe(ReviewStatus::Hidden)
        ->and($hiddenReview->hidden_at)->not->toBeNull();

    $this->get(route('coaches.show', $profile->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('coaches/show')
            ->where('reviewSummary.count', 1)
            ->has('coach.reviews', 1)
            ->where('coach.reviews.0.title', 'Excellent session'));
});
