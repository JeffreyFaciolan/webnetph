<?php

use App\Models\AppSetting;
use App\Notifications\PlatformInquiryReceived;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;

test('visitor can submit the general platform inquiry form', function () {
    Notification::fake();
    AppSetting::setValue(AppSetting::KEY_ADMIN_ALERT_EMAIL, 'admin@example.com');

    $this->post(route('inquiries.store'), [
        'full_name' => 'Jane Student',
        'email' => 'jane@example.com',
        'phone' => '09171234567',
        'school' => 'City Sports Club',
        'course' => 'Youth basketball coaching',
        'year_level' => 'Program coordinator',
        'message' => 'I would like to inquire about partnering with the platform.',
    ])
        ->assertRedirect()
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    Notification::assertSentOnDemand(
        PlatformInquiryReceived::class,
        fn (PlatformInquiryReceived $notification, array $channels, AnonymousNotifiable $notifiable): bool => $notifiable->routes['mail'] === 'admin@example.com',
    );
});

test('platform inquiry requires a name and a valid email', function () {
    $this->post(route('inquiries.store'), [
        'full_name' => '',
        'email' => 'not-an-email',
    ])->assertSessionHasErrors(['full_name', 'email']);
});

test('platform inquiry is not delivered when no admin alert email is configured', function () {
    Notification::fake();
    config(['mail.admin_address' => null]);

    $this->post(route('inquiries.store'), [
        'full_name' => 'Jane Student',
        'email' => 'jane@example.com',
    ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    Notification::assertNothingSent();
});
