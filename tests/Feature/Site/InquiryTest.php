<?php

use App\Models\Inquiry;
use App\Models\Product;
use App\Notifications\InquiryReceived;
use App\Support\SiteSettings;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\RateLimiter;

beforeEach(function () {
    Notification::fake();
    RateLimiter::clear('inquiries');
    app(SiteSettings::class)->put(['inquiry_recipient_email' => 'sales@example.test']);
});

function inquiryPayload(array $overrides = []): array
{
    return [
        'name' => 'Ana Cruz',
        'email' => 'ana@example.test',
        'company' => 'Example Co.',
        'subject' => 'Quote request',
        'message' => 'We would like to know more about your services.',
        'consent' => true,
        'website' => '',
        'form_token' => Crypt::encryptString((string) now()->subMinute()->timestamp),
        ...$overrides,
    ];
}

test('a visitor can send an inquiry and staff are notified by email', function () {
    $product = Product::factory()->published()->create();

    $this->from('/contact')
        ->post('/contact', inquiryPayload(['product_id' => $product->id]))
        ->assertRedirect('/contact')
        ->assertSessionHas('success');

    $inquiry = Inquiry::query()->sole();
    expect($inquiry->email)->toBe('ana@example.test')
        ->and($inquiry->product_id)->toBe($product->id)
        ->and($inquiry->status->value)->toBe('new');

    Notification::assertSentTo(
        new AnonymousNotifiable,
        InquiryReceived::class,
        fn ($notification, $channels, $notifiable) => $notifiable->routes['mail'] === 'sales@example.test',
    );
});

test('inquiries are validated', function () {
    $this->post('/contact', inquiryPayload(['email' => 'not-an-email', 'message' => 'short', 'consent' => false]))
        ->assertSessionHasErrors(['email', 'message', 'consent']);

    expect(Inquiry::query()->count())->toBe(0);
});

test('honeypot submissions are silently discarded', function () {
    $this->post('/contact', inquiryPayload(['website' => 'https://spam.example']))
        ->assertSessionHas('success');

    expect(Inquiry::query()->count())->toBe(0);
    Notification::assertNothingSent();
});

test('forms submitted too quickly or without a valid token are discarded', function (array $overrides) {
    $this->post('/contact', inquiryPayload($overrides))->assertSessionHas('success');

    expect(Inquiry::query()->count())->toBe(0);
})->with([
    'instant submit' => [fn () => ['form_token' => Crypt::encryptString((string) now()->timestamp)]],
    'tampered token' => [['form_token' => 'not-encrypted']],
    'missing token' => [['form_token' => null]],
]);

test('inquiries are rate limited per visitor', function () {
    foreach (range(1, 3) as $attempt) {
        $this->post('/contact', inquiryPayload())->assertRedirect();
    }

    $this->post('/contact', inquiryPayload())->assertTooManyRequests();
    expect(Inquiry::query()->count())->toBe(3);
});

test('the contact page provides a spam-protection token', function () {
    $this->get('/contact')->assertInertia(fn ($page) => $page->component('site/contact')->has('formToken'));
});
