<?php

namespace App\Http\Controllers;

use App\Enums\BookingStatus;
use App\Enums\CoachProfileStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\Booking;
use App\Models\CoachProfile;
use App\Models\CoachService;
use App\Models\ContentPage;
use App\Models\OjtInquiry;
use App\Models\OjtProgram;
use App\Models\Sport;
use App\Models\User;
use App\Services\ProfileAnalytics;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private readonly ProfileAnalytics $analytics) {}

    public function __invoke(Request $request): Response
    {
        $user = $request->user()->loadMissing(['coachProfile', 'cmsRole', 'cmsModules']);
        $isAdmin = $user->isAdmin();
        $coachProfile = $user->coachProfile;

        return Inertia::render('dashboard', [
            'profile' => $coachProfile?->only([
                'id',
                'display_name',
                'headline',
                'status',
                'booking_mode',
                'trial_started_at',
                'trial_ends_at',
                'published_at',
            ]),
            'reach' => $coachProfile ? $this->analytics->summary($coachProfile) : null,
            'coachStats' => $coachProfile ? $this->coachDashboard($coachProfile) : null,
            'role' => $user->role->value,
            'status' => $user->status->value,
            'isAdmin' => $isAdmin,
            'isCoach' => $user->isCoach(),
            'superAdmin' => $isAdmin ? $this->superAdminDashboard() : null,
        ]);
    }

    /**
     * A coach's own bookings, services, and review standing — never other
     * coaches' data, which belongs to the super admin view only.
     *
     * @return array<string, mixed>
     */
    private function coachDashboard(CoachProfile $profile): array
    {
        return [
            'bookings' => [
                'total' => $profile->bookings()->count(),
                'pending' => $profile->bookings()->where('status', BookingStatus::Pending)->count(),
                'confirmed' => $profile->bookings()->where('status', BookingStatus::Confirmed)->count(),
                'completed' => $profile->bookings()->where('status', BookingStatus::Completed)->count(),
                'cancelled' => $profile->bookings()
                    ->whereIn('status', [BookingStatus::Cancelled, BookingStatus::Declined, BookingStatus::NoShow])
                    ->count(),
                'upcoming' => $profile->bookings()
                    ->whereIn('status', [BookingStatus::Pending, BookingStatus::Confirmed])
                    ->where('starts_at', '>=', now())
                    ->count(),
            ],
            'services' => [
                'active' => $profile->services()->active()->count(),
                'total' => $profile->services()->count(),
            ],
            'reviews' => [
                'average' => round((float) $profile->reviews()->approved()->avg('rating'), 1),
                'count' => $profile->reviews()->approved()->count(),
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function superAdminDashboard(): array
    {
        return [
            'summary' => [
                'totalUsers' => User::query()->count(),
                'activeUsers' => User::query()->active()->count(),
                'suspendedUsers' => User::query()->where('status', UserStatus::Suspended)->count(),
                'adminUsers' => User::query()->role(UserRole::Admin)->count(),
                'totalCoaches' => User::query()->role(UserRole::Coach)->count(),
                'activeCoaches' => User::query()->role(UserRole::Coach)->active()->count(),
                'publishedProfiles' => CoachProfile::query()->published()->count(),
                'draftProfiles' => CoachProfile::query()->where('status', CoachProfileStatus::Draft)->count(),
                'sports' => Sport::query()->count(),
                'activeServices' => CoachService::query()->active()->count(),
            ],
            'bookings' => [
                'total' => Booking::query()->count(),
                'pending' => Booking::query()->where('status', BookingStatus::Pending)->count(),
                'confirmed' => Booking::query()->where('status', BookingStatus::Confirmed)->count(),
                'completed' => Booking::query()->where('status', BookingStatus::Completed)->count(),
                'cancelled' => Booking::query()->where('status', BookingStatus::Cancelled)->count(),
                'declined' => Booking::query()->where('status', BookingStatus::Declined)->count(),
                'upcomingActive' => Booking::query()
                    ->whereIn('status', [BookingStatus::Pending, BookingStatus::Confirmed])
                    ->where('starts_at', '>=', now())
                    ->count(),
            ],
            'content' => [
                'publishedPages' => ContentPage::query()->published()->count(),
                'draftPages' => ContentPage::query()->where('is_published', false)->count(),
                'publishedPrograms' => OjtProgram::query()->published()->count(),
                'draftPrograms' => OjtProgram::query()->where('is_published', false)->count(),
                'pendingInquiries' => OjtInquiry::query()->where('status', OjtInquiry::STATUS_PENDING)->count(),
                'openInquiries' => OjtInquiry::query()
                    ->whereIn('status', [OjtInquiry::STATUS_PENDING, OjtInquiry::STATUS_IN_REVIEW])
                    ->count(),
            ],
            'recentBookings' => $this->recentBookings(),
            'recentCoaches' => $this->recentCoaches(),
            'actions' => [
                ['label' => 'Manage users', 'route' => 'admin.users.index'],
                ['label' => 'Access control', 'route' => 'admin.access.index'],
                ['label' => 'Payments', 'route' => 'admin.payments.index'],
                ['label' => 'Public pages', 'route' => 'admin.pages.index'],
                ['label' => 'Inquiries', 'route' => 'admin.inquiries.index'],
                ['label' => 'Branding', 'route' => 'admin.branding.edit'],
                ['label' => 'Settings', 'route' => 'admin.settings.edit'],
            ],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function recentBookings(): array
    {
        return Booking::query()
            ->select(['id', 'coach_profile_id', 'coach_service_id', 'guest_name', 'guest_email', 'starts_at', 'status', 'created_at'])
            ->with([
                'coachProfile:id,display_name,slug',
                'coachService:id,name,duration_minutes,price',
            ])
            ->latest()
            ->limit(6)
            ->get()
            ->map(fn (Booking $booking): array => [
                'id' => $booking->id,
                'guest_name' => $booking->guest_name,
                'guest_email' => $booking->guest_email,
                'starts_at' => $booking->starts_at,
                'status' => $booking->status->value,
                'created_at' => $booking->created_at,
                'coach' => $booking->coachProfile ? [
                    'display_name' => $booking->coachProfile->display_name,
                    'slug' => $booking->coachProfile->slug,
                ] : null,
                'service' => $booking->coachService ? [
                    'name' => $booking->coachService->name,
                    'duration_minutes' => $booking->coachService->duration_minutes,
                    'price' => $booking->coachService->price,
                ] : null,
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function recentCoaches(): array
    {
        return CoachProfile::query()
            ->select(['id', 'user_id', 'slug', 'display_name', 'headline', 'status', 'published_at', 'trial_ends_at', 'created_at'])
            ->with(['user:id,name,email,status'])
            ->withCount([
                'bookings',
                'services as active_services_count' => fn (Builder $query) => $query->active(),
            ])
            ->latest()
            ->limit(6)
            ->get()
            ->map(fn (CoachProfile $profile): array => [
                'id' => $profile->id,
                'display_name' => $profile->display_name,
                'headline' => $profile->headline,
                'slug' => $profile->slug,
                'status' => $profile->status->value,
                'published_at' => $profile->published_at,
                'trial_ends_at' => $profile->trial_ends_at,
                'created_at' => $profile->created_at,
                'bookings_count' => $profile->bookings_count,
                'active_services_count' => $profile->active_services_count,
                'user' => $profile->user ? [
                    'name' => $profile->user->name,
                    'email' => $profile->user->email,
                    'status' => $profile->user->status->value,
                ] : null,
            ])
            ->all();
    }
}