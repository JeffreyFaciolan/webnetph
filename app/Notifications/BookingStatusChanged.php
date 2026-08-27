<?php

namespace App\Notifications;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Notifications\Concerns\UsesPlatformBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent to the guest whenever the coach moves their booking to a new status.
 */
class BookingStatusChanged extends Notification implements ShouldQueue
{
    use Queueable;
    use UsesPlatformBranding;

    public function __construct(
        private readonly Booking $booking,
        private readonly BookingStatus $status,
        private readonly ?string $notes = null,
    ) {
        $this->afterCommit();
    }

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $this->booking->loadMissing(['coachProfile', 'coachService']);

        $coachName = $this->booking->coachProfile->display_name;
        $when = $this->formatMoment($this->booking->starts_at);

        [$subject, $greeting, $body] = match ($this->status) {
            BookingStatus::Confirmed => [
                'Your booking is confirmed',
                'Your session is confirmed',
                "{$coachName} confirmed your session on {$when}.",
            ],
            BookingStatus::Declined => [
                'Your booking request was declined',
                'Your request was declined',
                "{$coachName} is unable to take your session on {$when}.",
            ],
            BookingStatus::Cancelled => [
                'Your booking was cancelled',
                'Your session was cancelled',
                "The session with {$coachName} on {$when} has been cancelled.",
            ],
            BookingStatus::Completed => [
                'Thanks for training with us',
                'Your session is complete',
                "Your session with {$coachName} on {$when} has been marked complete.",
            ],
            BookingStatus::NoShow => [
                'Your booking was marked as a no-show',
                'Session marked as a no-show',
                "{$coachName} marked the session on {$when} as a no-show.",
            ],
            default => [
                'Your booking was updated',
                'Booking updated',
                "Your session with {$coachName} on {$when} is now {$this->status->label()}.",
            ],
        };

        $message = (new MailMessage)
            ->subject($subject)
            ->greeting("Hello {$this->booking->guest_name},")
            ->line($greeting)
            ->line($body);

        if (filled($this->notes)) {
            $message->line("Note from the coach: {$this->notes}");
        }

        return $message
            ->action('View booking', route('bookings.manage.show', $this->booking->public_token))
            ->salutation('Regards, '.$this->siteName());
    }
}
