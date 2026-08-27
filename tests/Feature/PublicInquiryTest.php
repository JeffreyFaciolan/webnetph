<?php

use App\Models\AppSetting;
use App\Models\OjtInquiry;
use App\Models\OjtProgram;
use App\Notifications\NewOjtInquirySubmitted;
use App\Notifications\OjtInquiryConfirmation;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;

function publishedProgram(): OjtProgram
{
    return OjtProgram::query()->create([
        'title' => 'Web Development OJT Program',
        'slug' => 'web-development-ojt-program',
        'summary' => 'Hands-on web development training.',
        'description' => 'Students train on practical web application tasks.',
        'duration' => '300 hours',
        'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
        'requirements' => 'Basic programming knowledge.',
        'is_published' => true,
        'published_at' => now(),
    ]);
}

test('visitor can submit an inquiry for a published program', function () {
    Notification::fake();
    config(['mail.inquiries.admin_address' => 'admin@example.com']);
    AppSetting::setValue(AppSetting::KEY_INQUIRY_ADMIN_EMAIL, 'inquiries@example.com');

    $program = publishedProgram();

    $this->post(route('inquiries.store'), [
        'ojt_program_id' => $program->id,
        'full_name' => 'Jane Student',
        'email' => 'jane@example.com',
        'phone' => '09171234567',
        'school' => 'City College',
        'course' => 'BS Information Technology',
        'year_level' => '4th year',
        'message' => 'I would like to inquire about available slots.',
    ])
        ->assertRedirect()
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    $this->assertDatabaseHas('ojt_inquiries', [
        'ojt_program_id' => $program->id,
        'full_name' => 'Jane Student',
        'email' => 'jane@example.com',
        'status' => OjtInquiry::STATUS_PENDING,
    ]);

    Notification::assertSentOnDemand(
        OjtInquiryConfirmation::class,
        fn (OjtInquiryConfirmation $notification, array $channels, AnonymousNotifiable $notifiable): bool => $notifiable->routes['mail'] === 'jane@example.com',
    );

    Notification::assertSentOnDemand(
        NewOjtInquirySubmitted::class,
        fn (NewOjtInquirySubmitted $notification, array $channels, AnonymousNotifiable $notifiable): bool => $notifiable->routes['mail'] === 'inquiries@example.com',
    );
});

test('visitor cannot submit an inquiry for an unpublished program', function () {
    $program = OjtProgram::query()->create([
        'title' => 'Draft Program',
        'slug' => 'draft-program',
        'delivery_mode' => OjtProgram::DELIVERY_ONSITE,
        'is_published' => false,
    ]);

    $this->post(route('inquiries.store'), [
        'ojt_program_id' => $program->id,
        'full_name' => 'Jane Student',
        'email' => 'jane@example.com',
    ])->assertSessionHasErrors('ojt_program_id');
});