<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\ReviewStatus;
use App\Models\Booking;
use App\Models\CoachReview;
use App\Models\User;
use App\Notifications\ReviewInvitation;
use App\Support\PlatformSettings;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ReviewService
{
    public function inviteForBooking(Booking $booking): CoachReview
    {
        $booking->loadMissing(['review', 'coachProfile', 'coachService']);

        if ($booking->status !== BookingStatus::Completed) {
            throw ValidationException::withMessages([
                'booking' => 'Only completed bookings can receive reviews.',
            ]);
        }

        if ($booking->review) {
            return $booking->review;
        }

        $review = $booking->review()->create([
            'coach_profile_id' => $booking->coach_profile_id,
            'coach_service_id' => $booking->coach_service_id,
            'public_token' => $this->uniquePublicToken(),
            'reviewer_name' => $booking->guest_name,
            'reviewer_email' => $booking->guest_email,
            'status' => ReviewStatus::Pending,
        ]);

        Notification::route('mail', $review->reviewer_email)
            ->notify(new ReviewInvitation($review));

        return $review;
    }
    /**
     * @param  array<string, mixed>  $data
     */
    public function submit(CoachReview $review, array $data): CoachReview
    {
        if ($review->isSubmitted()) {
            throw ValidationException::withMessages([
                'review' => 'This review has already been submitted.',
            ]);
        }

        $review->booking()->where('status', BookingStatus::Completed)->firstOrFail();

        $settings = app(PlatformSettings::class);
        $rating = (int) $data['rating'];
        $autoApprove = $settings->reviewAutoApprove() && $rating > $settings->reviewFlagRating();

        $review->update([
            'rating' => $rating,
            'title' => $data['title'] ?? null,
            'body' => $data['body'],
            'status' => $autoApprove ? ReviewStatus::Approved : ReviewStatus::Pending,
            'submitted_at' => now(),
            'approved_at' => $autoApprove ? now() : null,
        ]);

        return $review->refresh();
    }

    public function reply(CoachReview $review, string $reply): CoachReview
    {
        if (! $review->isSubmitted()) {
            throw ValidationException::withMessages([
                'coach_reply' => 'Only submitted reviews can receive a coach reply.',
            ]);
        }

        $review->update([
            'coach_reply' => $reply,
            'coach_replied_at' => now(),
        ]);

        return $review->refresh();
    }

    public function moderate(CoachReview $review, ReviewStatus $status, User $moderator, ?string $notes = null): CoachReview
    {
        if (! $review->isSubmitted()) {
            throw ValidationException::withMessages([
                'status' => 'Only submitted reviews can be moderated.',
            ]);
        }

        return DB::transaction(function () use ($review, $status, $moderator, $notes): CoachReview {
            $review->forceFill([
                'status' => $status,
                'moderated_by' => $moderator->id,
                'moderation_notes' => $notes,
                'approved_at' => $status === ReviewStatus::Approved ? now() : null,
                'hidden_at' => $status === ReviewStatus::Hidden ? now() : null,
            ])->save();

            return $review->refresh();
        });
    }

    private function uniquePublicToken(): string
    {
        do {
            $token = Str::random(48);
        } while (CoachReview::query()->where('public_token', $token)->exists());

        return $token;
    }
}
