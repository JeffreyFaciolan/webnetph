<?php

use App\Enums\CoachProfileStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;

use function Pest\Laravel\assertAuthenticated;

it('renders the registration screen', function () {
    $response = $this->get('/register');

    $response->assertSuccessful();
});

it('registers new users as coaches with a draft profile and trial', function () {
    $response = $this->post('/register', [
        'name' => 'Test Coach',
        'email' => 'coach@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'terms' => true,
    ]);

    assertAuthenticated();
    $response->assertRedirect(route('verification.notice', absolute: false));

    $user = User::query()->where('email', 'coach@example.com')->firstOrFail();
    $profile = $user->coachProfile()->firstOrFail();

    expect($user->role)->toBe(UserRole::Coach)
        ->and($user->status)->toBe(UserStatus::Active)
        ->and($user->terms_accepted_at)->not->toBeNull()
        ->and($profile->display_name)->toBe('Test Coach')
        ->and($profile->status)->toBe(CoachProfileStatus::Draft)
        ->and($profile->trial_started_at)->not->toBeNull()
        ->and($profile->trial_ends_at)->not->toBeNull();
});

it('requires terms consent during registration', function () {
    $this->post('/register', [
        'name' => 'Test Coach',
        'email' => 'coach@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'terms' => false,
    ])->assertSessionHasErrors('terms');
});