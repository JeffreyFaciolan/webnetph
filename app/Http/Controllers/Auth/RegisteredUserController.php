<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\StoreCoachRegistrationRequest;
use App\Models\User;
use App\Support\PlatformSettings;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page.
     */
    public function create(): Response
    {
        return Inertia::render('auth/register');
    }

    /**
     * Handle an incoming coach registration request.
     */
    public function store(StoreCoachRegistrationRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $trialStartedAt = now();

        $user = DB::transaction(function () use ($validated, $trialStartedAt): User {
            $user = User::query()->create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
                'role' => UserRole::Coach,
                'status' => UserStatus::Active,
                'terms_accepted_at' => now(),
            ]);

            $user->coachProfile()->create([
                'display_name' => $validated['name'],
                'trial_started_at' => $trialStartedAt,
                'trial_ends_at' => $trialStartedAt->copy()->addDays(app(PlatformSettings::class)->coachTrialDays()),
            ]);

            return $user;
        });

        event(new Registered($user));

        Auth::login($user);

        return to_route('verification.notice');
    }
}