<?php

use App\Models\AppSetting;
use App\Models\CmsRole;
use App\Models\User;
use App\Notifications\AdminSettingsTestEmail;
use Database\Seeders\CmsAccessSeeder;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;

beforeEach(function () {
    $this->seed(CmsAccessSeeder::class);
});

function settingsAdmin(): User
{
    $adminRole = CmsRole::query()->where('slug', CmsRole::SLUG_ADMIN)->firstOrFail();

    return User::factory()->create(['cms_role_id' => $adminRole->id]);
}

function settingsManager(): User
{
    $managerRole = CmsRole::query()->where('slug', CmsRole::SLUG_CONTENT_MANAGER)->firstOrFail();

    return User::factory()->create(['cms_role_id' => $managerRole->id]);
}

test('admin can view notification settings', function () {
    $admin = settingsAdmin();

    $this->actingAs($admin)
        ->get(route('admin.settings.edit'))
        ->assertSuccessful();
});

test('admin can update inquiry notification email', function () {
    $admin = settingsAdmin();

    $this->actingAs($admin)
        ->put(route('admin.settings.update'), [
            'inquiry_admin_email' => 'admissions@example.com',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    $setting = AppSetting::query()
        ->where('key', AppSetting::KEY_INQUIRY_ADMIN_EMAIL)
        ->firstOrFail();

    expect($setting->value)->toBe('admissions@example.com')
        ->and($setting->updated_by)->toBe($admin->id);
});

test('admin can send a test email to the inquiry notification address', function () {
    Notification::fake();

    $admin = settingsAdmin();

    $this->actingAs($admin)
        ->post(route('admin.settings.test-email'), [
            'inquiry_admin_email' => 'support@example.com',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    Notification::assertSentOnDemand(
        AdminSettingsTestEmail::class,
        fn (AdminSettingsTestEmail $notification, array $channels, AnonymousNotifiable $notifiable): bool => $notifiable->routes['mail'] === 'support@example.com',
    );
});

test('test email requires a valid email address', function () {
    Notification::fake();

    $admin = settingsAdmin();

    $this->actingAs($admin)
        ->post(route('admin.settings.test-email'), [
            'inquiry_admin_email' => 'not-an-email',
        ])
        ->assertSessionHasErrors('inquiry_admin_email');

    Notification::assertNothingSent();
});

test('non admin cannot update notification settings', function () {
    $manager = settingsManager();

    $this->actingAs($manager)
        ->put(route('admin.settings.update'), [
            'inquiry_admin_email' => 'blocked@example.com',
        ])
        ->assertForbidden();
});

test('non admin cannot send test emails', function () {
    Notification::fake();

    $manager = settingsManager();

    $this->actingAs($manager)
        ->post(route('admin.settings.test-email'), [
            'inquiry_admin_email' => 'blocked@example.com',
        ])
        ->assertForbidden();

    Notification::assertNothingSent();
});