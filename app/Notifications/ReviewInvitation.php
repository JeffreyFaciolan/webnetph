<?php

namespace App\Notifications;

use App\Models\CoachReview;
use App\Notifications\Concerns\UsesPlatformBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent to the guest once their session is completed, inviting a review.
 */
class ReviewInvitation extends Notification implements ShouldQueue
{
    use Queueable;
    use UsesPlatformBranding;

    public function __construct(private readonly CoachReview $review)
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
        $this->review->loadMissing(['coachProfile', 'coachService']);

        return (new MailMessage)
            ->subject('How was your session?')
            ->greeting("Hello {$this->review->reviewer_name},")
            ->line("Thanks for training with {$this->review->coachProfile->display_name}.")
            ->line('Service: '.($this->review->coachService?->name ?? 'Coaching session'))
            ->line('Leaving a short review helps other people find the right coach.')
            ->action('Write a review', route('reviews.show', $this->review->public_token))
            ->line('This link is unique to your session and can only be used once.')
            ->salutation('Regards, '.$this->siteName());
    }
}
