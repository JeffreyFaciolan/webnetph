<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\CoachProfile;
use App\Models\CoachService;
use App\Models\User;
use App\Notifications\BookingCancelledByGuest;
use App\Notifications\BookingRequestReceived;
use App\Notifications\BookingStatusChanged;
use App\Notifications\NewBookingRequest;
use App\Support\PlatformSettings;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class BookingService
{
    public function __construct(private readonly PlatformSettings $settings) {}
    /**
     * @param  array<string, mixed>  $data
     */
    public function createGuestBooking(CoachProfile $profile, array $data): Booking
    {
        return DB::transaction(function () use ($profile, $data): Booking {
            $profile = CoachProfile::query()
                ->publiclyVisible()
                ->whereKey($profile->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! $profile->acceptsBookings()) {
                throw ValidationException::withMessages([
                    'booking' => 'This coach prefers to be contacted directly.',
                ]);
            }

            $service = CoachService::query()
                ->whereBelongsTo($profile, 'coachProfile')
                ->active()
                ->findOrFail($data['coach_service_id']);

            $startsAt = Carbon::parse($data['starts_at']);
            $endsAt = $startsAt->copy()->addMinutes($service->duration_minutes);

            $this->ensureAvailable($profile, $startsAt, $endsAt);

            $booking = $profile->bookings()->create([
                'coach_service_id' => $service->id,
                'public_token' => $this->uniquePublicToken(),
                'guest_name' => $data['guest_name'],
                'guest_email' => $data['guest_email'],
                'guest_phone' => $data['guest_phone'] ?? null,
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'status' => BookingStatus::Pending,
                'notes' => $data['notes'] ?? null,
            ]);

            $booking->statusLogs()->create([
                'to_status' => BookingStatus::Pending,
                'notes' => 'Booking requested by guest.',
            ]);

            $booking->load(['coachProfile:id,user_id,display_name,slug', 'coachService:id,name,duration_minutes,price']);

            Notification::route('mail', $booking->guest_email)
                ->notify(new BookingRequestReceived($booking));

            $booking->coachProfile->user?->notify(new NewBookingRequest($booking));

            return $booking;
        });
    }

    public function transition(Booking $booking, BookingStatus $status, ?User $actor = null, ?string $notes = null): Booking
    {
        return DB::transaction(function () use ($booking, $status, $actor, $notes): Booking {
            $booking->refresh();
            $fromStatus = $booking->status;

            if ($fromStatus === $status) {
                return $booking;
            }

            if (! $this->canTransition($fromStatus, $status)) {
                throw ValidationException::withMessages([
                    'status' => 'This booking cannot move to the selected status.',
                ]);
            }

            $timestamps = match ($status) {
                BookingStatus::Confirmed => ['confirmed_at' => now()],
                BookingStatus::Completed => ['completed_at' => now()],
                BookingStatus::Cancelled, BookingStatus::Declined, BookingStatus::NoShow => ['cancelled_at' => now()],
                default => [],
            };

            $booking->forceFill([
                'status' => $status,
                ...$timestamps,
            ])->save();

            $booking->statusLogs()->create([
                'changed_by' => $actor?->id,
                'from_status' => $fromStatus,
                'to_status' => $status,
                'notes' => $notes,
            ]);

            if ($status === BookingStatus::Completed) {
                app(ReviewService::class)->inviteForBooking($booking->refresh());
            }

            $booking->refresh();

            $this->announceTransition($booking, $status, $actor, $notes);

            return $booking;
        });
    }

    /**
     * A null actor means the guest drove the change through their public link,
     * so the coach is the one who needs telling.
     */
    private function announceTransition(Booking $booking, BookingStatus $status, ?User $actor, ?string $notes): void
    {
        $booking->loadMissing(['coachProfile.user', 'coachService']);

        if ($actor === null && $status === BookingStatus::Cancelled) {
            $booking->coachProfile->user?->notify(new BookingCancelledByGuest($booking));

            return;
        }

        Notification::route('mail', $booking->guest_email)
            ->notify(new BookingStatusChanged($booking, $status, $notes));
    }

    public function cancelByGuest(Booking $booking): Booking
    {
        if (! $booking->canBeCancelledByGuest()) {
            throw ValidationException::withMessages([
                'booking' => 'This booking can no longer be cancelled online.',
            ]);
        }

        $cutoffHours = $this->settings->bookingCancelCutoffHours();

        if ($cutoffHours > 0 && $booking->starts_at->isBefore(now()->addHours($cutoffHours))) {
            throw ValidationException::withMessages([
                'booking' => "Bookings can only be cancelled online at least {$cutoffHours} hours before the session.",
            ]);
        }

        return $this->transition($booking, BookingStatus::Cancelled, notes: 'Cancelled by guest.');
    }

    private function ensureAvailable(CoachProfile $profile, Carbon $startsAt, Carbon $endsAt): void
    {
        if ($startsAt->isPast()) {
            throw ValidationException::withMessages([
                'starts_at' => 'Choose a future booking time.',
            ]);
        }

        $minNoticeHours = $this->settings->bookingMinNoticeHours();

        if ($minNoticeHours > 0 && $startsAt->isBefore(now()->addHours($minNoticeHours))) {
            throw ValidationException::withMessages([
                'starts_at' => "Bookings must be requested at least {$minNoticeHours} hours in advance.",
            ]);
        }

        $maxAdvanceDays = $this->settings->bookingMaxAdvanceDays();

        if ($maxAdvanceDays > 0 && $startsAt->isAfter(now()->addDays($maxAdvanceDays))) {
            throw ValidationException::withMessages([
                'starts_at' => "Bookings can only be made up to {$maxAdvanceDays} days ahead.",
            ]);
        }

        $hasAvailability = $profile->availability()
            ->active()
            ->where('weekday', $startsAt->dayOfWeek)
            ->where('starts_at', '<=', $startsAt->format('H:i:s'))
            ->where('ends_at', '>=', $endsAt->format('H:i:s'))
            ->exists();

        if (! $hasAvailability) {
            throw ValidationException::withMessages([
                'starts_at' => 'This coach is not available at that time.',
            ]);
        }

        $isBlocked = $profile->blockedDates()
            ->whereDate('blocked_date', $startsAt->toDateString())
            ->exists();

        if ($isBlocked) {
            throw ValidationException::withMessages([
                'starts_at' => 'This date is blocked by the coach.',
            ]);
        }

        $hasConflict = $profile->bookings()
            ->active()
            ->where('starts_at', '<', $endsAt)
            ->where('ends_at', '>', $startsAt)
            ->lockForUpdate()
            ->exists();

        if ($hasConflict) {
            throw ValidationException::withMessages([
                'starts_at' => 'That time is already booked.',
            ]);
        }
    }

    private function canTransition(BookingStatus $fromStatus, BookingStatus $toStatus): bool
    {
        return match ($fromStatus) {
            BookingStatus::Pending => in_array($toStatus, [BookingStatus::Confirmed, BookingStatus::Declined, BookingStatus::Cancelled], true),
            BookingStatus::Confirmed => in_array($toStatus, [BookingStatus::Completed, BookingStatus::NoShow, BookingStatus::Cancelled], true),
            default => false,
        };
    }

    private function uniquePublicToken(): string
    {
        do {
            $token = Str::random(48);
        } while (Booking::query()->where('public_token', $token)->exists());

        return $token;
    }
}
