<?php

namespace App\Notifications;

use App\Models\Inquiry;
use App\Support\SiteSettings;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Emailed to the inquiry recipient from Site Settings. The inquiry is already
 * stored, so a mail failure never loses the message.
 */
class InquiryReceived extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public readonly Inquiry $inquiry)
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
        $inquiry = $this->inquiry->loadMissing('product');
        $companyName = app(SiteSettings::class)->companyName();

        $message = (new MailMessage)
            ->subject('New website inquiry from '.$inquiry->name)
            ->replyTo($inquiry->email, $inquiry->name)
            ->greeting('New inquiry received')
            ->line('Name: '.$inquiry->name)
            ->line('Email: '.$inquiry->email);

        foreach (['phone' => 'Phone', 'company' => 'Company', 'subject' => 'Subject'] as $field => $label) {
            if (filled($inquiry->{$field})) {
                $message->line($label.': '.$inquiry->{$field});
            }
        }

        if ($inquiry->product) {
            $message->line('About: '.$inquiry->product->title);
        }

        return $message
            ->line('Message:')
            ->line($inquiry->message)
            ->action('Open in CMS', route('admin.inquiries.show', $inquiry))
            ->salutation('— '.$companyName.' website');
    }
}
