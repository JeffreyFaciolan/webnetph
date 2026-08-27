<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Enums\CoachProfileStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateManagedCoachRequest;
use App\Models\Booking;
use App\Models\CoachProfile;
use App\Models\CoachService;
use App\Models\Sport;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CoachManagerController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/coaches', [
            'summary' => [
                'totalCoaches' => User::query()->role(UserRole::Coach)->count(),
                'activeCoaches' => User::query()->role(UserRole::Coach)->active()->count(),
                'suspendedCoaches' => User::query()->role(UserRole::Coach)->where('status', UserStatus::Suspended)->count(),
                'publishedProfiles' => CoachProfile::query()->published()->count(),
                'draftProfiles' => CoachProfile::query()->where('status', CoachProfileStatus::Draft)->count(),
                'pendingBookings' => Booking::query()->where('status', BookingStatus::Pending)->count(),
                'activeServices' => CoachService::query()->active()->count(),
            ],
            'coaches' => CoachProfile::query()
                ->select([
                    'id',
                    'user_id',
                    'slug',
                    'display_name',
                    'headline',
                    'location',
                    'status',
                    'trial_started_at',
                    'trial_ends_at',
                    'published_at',
                    'created_at',
                ])
                ->with([
                    'user:id,name,email,status,email_verified_at,created_at',
                    'sports:id,name,slug',
                    'services:id,coach_profile_id,name,duration_minutes,price,is_active,sort_order',
                ])
                ->withCount([
                    'sports',
                    'services as active_services_count' => fn (Builder $query) => $query->active(),
                    'bookings',
                    'bookings as pending_bookings_count' => fn (Builder $query) => $query->where('status', BookingStatus::Pending),
                    'bookings as confirmed_bookings_count' => fn (Builder $query) => $query->where('status', BookingStatus::Confirmed),
                    'bookings as completed_bookings_count' => fn (Builder $query) => $query->where('status', BookingStatus::Completed),
                ])
                ->latest()
                ->get(),
            'userStatuses' => collect(UserStatus::cases())->map(fn (UserStatus $status) => $status->value)->values(),
            'profileStatuses' => collect(CoachProfileStatus::cases())->map(fn (CoachProfileStatus $status) => $status->value)->values(),
        ]);
    }

    public function update(UpdateManagedCoachRequest $request, CoachProfile $coachProfile): RedirectResponse
    {
        $validated = $request->validated();
        $profileStatus = CoachProfileStatus::from($validated['profile_status']);

        $coachProfile->user()->update([
            'status' => UserStatus::from($validated['user_status']),
        ]);

        $coachProfile->forceFill([
            'status' => $profileStatus,
            'trial_ends_at' => $validated['trial_ends_at'] ?? null,
            'published_at' => $profileStatus === CoachProfileStatus::Published
                ? ($coachProfile->published_at ?? now())
                : null,
        ])->save();

        return back()->with('success', 'Coach has been updated.');
    }
}