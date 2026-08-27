<?php

namespace App\Notifications;

use App\Models\Booking;
use App\Notifications\Concerns\UsesPlatformBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent to the coach when a guest requests one of their services.
 */
class NewBookingRequest extends Notification implements ShouldQueue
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

        $message = (new MailMessage)
            ->subject('New booking request')
            ->greeting('You have a new booking request')
            ->line("Guest: {$this->booking->guest_name} ({$this->booking->guest_email})")
            ->line('Service: '.($this->booking->coachService?->name ?? 'Coaching session'))
            ->line('When: '.$this->formatMoment($this->booking->starts_at));

        if (filled($this->booking->notes)) {
            $message->line('Notes: '.$this->booking->notes);
        }

        return $message
            ->action('Review booking', route('coach.bookings.index'))
            ->line('Confirm or decline the request so the guest knows where they stand.')
            ->salutation('Regards, '.$this->siteName());
    }
}
