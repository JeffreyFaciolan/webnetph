<?php

namespace App\Notifications;

use App\Models\Booking;
use App\Notifications\Concerns\UsesPlatformBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent to the coach when a guest cancels through their public booking link.
 */
class BookingCancelledByGuest extends Notification implements ShouldQueue
{
    use Queueable;
    use UsesPlatformBranding;

    public function __construct(private readonly Booking $booking)
    {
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
        $this->booking->loadMissing('coachService');

        return (new MailMessage)
            ->subject('A guest cancelled their booking')
            ->greeting('A booking was cancelled')
            ->line("{$this->booking->guest_name} cancelled their session.")
            ->line('Service: '.($this->booking->coachService?->name ?? 'Coaching session'))
            ->line('When: '.$this->formatMoment($this->booking->starts_at))
            ->line('That time slot is now free for other guests.')
            ->action('View bookings', route('coach.bookings.index'))
            ->salutation('Regards, '.$this->siteName());
    }
}
