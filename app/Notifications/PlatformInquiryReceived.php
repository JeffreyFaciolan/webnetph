<?php

namespace App\Notifications;

use App\Notifications\Concerns\UsesPlatformBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent to the admin alert inbox when a visitor submits the homepage's
 * general "Platform inquiry" form. Mail-only by design — nothing is
 * persisted, so this notification is the only record of the message.
 */
class PlatformInquiryReceived extends Notification implements ShouldQueue
{
    use Queueable;
    use UsesPlatformBranding;

    /**
     * @param  array<string, string|null>  $data  Validated StorePlatformInquiryRequest fields.
     */
    public function __construct(private readonly array $data)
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
        $message = (new MailMessage)
            ->subject('New platform inquiry from '.$this->data['full_name'])
            ->greeting('A visitor sent a general inquiry from the homepage')
            ->line('Name: '.$this->data['full_name'])
            ->line('Email: '.$this->data['email']);

        foreach ([
            'phone' => 'Phone',
            'school' => 'Club or organization',
            'course' => 'Sport or service interest',
            'year_level' => 'Role or age group',
        ] as $key => $label) {
            if (filled($this->data[$key] ?? null)) {
                $message->line($label.': '.$this->data[$key]);
            }
        }

        if (filled($this->data['message'] ?? null)) {
            $message->line('Message:')->line($this->data['message']);
        }

        return $message
            ->line('Reply directly to '.$this->data['email'].' to follow up — this message is not stored anywhere else.')
            ->salutation('Regards, '.$this->siteName());
    }
}
