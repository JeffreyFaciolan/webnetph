<?php

namespace App\Notifications;

use App\Models\CoachProfile;
use App\Notifications\Concerns\UsesPlatformBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Carbon;

/**
 * Scheduled reminder telling a coach their trial or paid access is running out.
 */
class SubscriptionExpiring extends Notification implements ShouldQueue
{
    use Queueable;
    use UsesPlatformBranding;

    public function __construct(
        private readonly CoachProfile $profile,
        private readonly Carbon $endsAt,
        private readonly int $daysLeft,
        private readonly bool $isTrial,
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
        $accessType = $this->isTrial ? 'free trial' : 'subscription';
        $expiredAlready = $this->daysLeft <= 0;

        $message = (new MailMessage)
            ->subject($expiredAlready ? "Your {$accessType} has ended" : "Your {$accessType} ends in {$this->daysLeft} days")
            ->greeting("Hello {$this->profile->display_name},");

        if ($expiredAlready) {
            $message
                ->line("Your {$accessType} ended on ".$this->formatDay($this->endsAt).'.')
                ->line('Your public profile is no longer listed in the coach directory.')
                ->line('Submit a payment proof to restore your listing.');
        } else {
            $message
                ->line("Your {$accessType} ends on ".$this->formatDay($this->endsAt).".")
                ->line('Renew before then to keep your profile visible and continue accepting bookings.');
        }

        return $message
            ->action('Open billing', route('coach.billing.index'))
            ->salutation('Regards, '.$this->siteName());
    }
}
