<?php

namespace App\Notifications;

use App\Enums\PaymentStatus;
use App\Models\CoachPayment;
use App\Notifications\Concerns\UsesPlatformBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent to the coach once an admin approves or rejects their payment proof.
 */
class PaymentReviewed extends Notification implements ShouldQueue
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
        $this->payment->loadMissing('coachSubscription');

        $approved = $this->payment->status === PaymentStatus::Approved;

        $message = (new MailMessage)
            ->subject($approved ? 'Your subscription is active' : 'Your payment needs attention')
            ->greeting($approved ? 'Payment approved' : 'Payment not approved')
            ->line("Plan: {$this->payment->plan_name}")
            ->line('Amount: '.$this->formatAmount($this->payment->amount));

        if ($approved) {
            $message->line('Your coach profile stays published until '.$this->formatDay($this->payment->coachSubscription?->ends_at).'.');
        } else {
            $message->line('We could not verify this payment, so your subscription was not extended.');
        }

        if (filled($this->payment->admin_notes)) {
            $message->line("Admin note: {$this->payment->admin_notes}");
        }

        return $message
            ->action('Open billing', route('coach.billing.index'))
            ->salutation('Regards, '.$this->siteName());
    }
}
