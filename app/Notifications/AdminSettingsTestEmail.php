<?php

namespace App\Notifications;

use App\Models\SiteBranding;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class AdminSettingsTestEmail extends Notification
{
    public function __construct(private readonly string $sentBy)
    {
        //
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
        $siteName = SiteBranding::current()->site_name;

        return (new MailMessage)
            ->subject("{$siteName} test email")
            ->greeting('SMTP test successful')
            ->line("This test email confirms that the {$siteName} admin settings can send mail using the configured mailer.")
            ->line("Sent by: {$this->sentBy}")
            ->line('If you received this message, your outgoing email configuration is working.');
    }
}