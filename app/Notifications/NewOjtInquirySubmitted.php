<?php

namespace App\Notifications;

use App\Models\OjtInquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewOjtInquirySubmitted extends Notification implements ShouldQueue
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
            ->subject('New OJT inquiry submitted')
            ->greeting('New inquiry received')
            ->line("Name: {$this->inquiry->full_name}")
            ->line("Email: {$this->inquiry->email}")
            ->line('Phone: '.($this->inquiry->phone ?: 'Not provided'))
            ->line('School: '.($this->inquiry->school ?: 'Not provided'))
            ->line('Course: '.($this->inquiry->course ?: 'Not provided'))
            ->line('Year level: '.($this->inquiry->year_level ?: 'Not provided'))
            ->line("Program: {$programTitle}")
            ->line('Message: '.($this->inquiry->message ?: 'No message provided'))
            ->action('Open inquiries', route('admin.inquiries.index'));
    }
}