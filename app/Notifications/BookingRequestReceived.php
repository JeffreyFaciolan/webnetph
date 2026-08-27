<?php

namespace App\Notifications;

use App\Models\Booking;
use App\Notifications\Concerns\UsesPlatformBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent to the guest as soon as they request a session.
 */
class BookingRequestReceived extends Notification implements ShouldQueue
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
        $this->booking->loadMissing(['coachProfile', 'coachService']);

        return (new MailMessage)
            ->subject('We received your booking request')
            ->greeting("Hello {$this->booking->guest_name},")
            ->line("Your session request with {$this->booking->coachProfile->display_name} has been sent and is waiting for the coach to confirm.")
            ->line('Service: '.($this->booking->coachService?->name ?? 'Coaching session'))
            ->line('When: '.$this->formatMoment($this->booking->starts_at))
            ->action('Manage your booking', route('bookings.manage.show', $this->booking->public_token))
            ->line('We will email you again as soon as the coach responds.')
            ->salutation('Regards, '.$this->siteName());
    }
}
