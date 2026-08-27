<?php

namespace App\Notifications;

use App\Models\OjtInquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OjtInquiryConfirmation extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(private readonly OjtInquiry $inquiry)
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
        $this->inquiry->loadMissing('program');

        $programTitle = $this->inquiry->program?->title ?? 'General inquiry';

        return (new MailMessage)
            ->subject('We received your OJT inquiry')
            ->greeting("Hello {$this->inquiry->full_name},")
            ->line('Thank you for sending your OJT inquiry. Our team has received it and will review your details.')
            ->line("Program: {$programTitle}")
            ->line('We will contact you using the email or phone number you provided once there is an update.')
            ->salutation('Regards, '.config('app.name'));
    }
}