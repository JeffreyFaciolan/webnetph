<?php

namespace App\Notifications;

use App\Models\CoachPayment;
use App\Notifications\Concerns\UsesPlatformBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent to the admin inbox when a coach uploads a payment proof for review.
 */
class PaymentProofSubmitted extends Notification implements ShouldQueue
{
    use Queueable;
    use UsesPlatformBranding;

    public function __construct(private readonly CoachPayment $payment)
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
        $this->payment->loadMissing('coachProfile');

        $message = (new MailMessage)
            ->subject('New subscription payment to review')
            ->greeting('A coach submitted a payment proof')
            ->line('Coach: '.($this->payment->coachProfile?->display_name ?? 'Unknown coach'))
            ->line("Plan: {$this->payment->plan_name} ({$this->payment->duration_days} days)")
            ->line('Amount: '.$this->formatAmount($this->payment->amount))
            ->line('Method: '.($this->payment->payment_method_name ?? 'Manual payment'));

        if (filled($this->payment->reference_number)) {
            $message->line("Reference: {$this->payment->reference_number}");
        }

        return $message
            ->action('Review payment', route('admin.payments.index'))
            ->salutation('Regards, '.$this->siteName());
    }
}
