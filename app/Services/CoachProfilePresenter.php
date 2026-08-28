<?php

namespace App\Services;

use App\Models\ContentPage;
use App\Models\CoachProfile;
use App\Models\SiteBranding;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Builds the "coaches/show" Inertia response shared by the public profile
 * page (PublicCoachController) and the coach's own draft/live preview of it
 * (Coach\ProfileController::preview()), so both stay in lockstep.
 */
class CoachProfilePresenter
{
    public function __construct(private readonly AvailabilityService $availability) {}

    public function render(CoachProfile $coach, bool $preview = false): Response
    {
        $coach->loadMissing([
            'sports:id,name,slug',
            'services' => fn ($query) => $query->active()->ordered()->select([
                'id',
                'coach_profile_id',
                'name',
                'description',
                'duration_minutes',
                'price',
                'is_active',
                'sort_order',
            ]),
            'availability' => fn ($query) => $query->active()->ordered()->select([
                'id',
                'coach_profile_id',
                'weekday',
                'starts_at',
                'ends_at',
                'slot_interval_minutes',
                'is_active',
            ]),
            'reviews' => fn ($query) => $query->approved()
                ->with('coachService:id,name')
                ->latest('submitted_at')
                ->limit(6)
                ->select([
                    'id',
                    'coach_profile_id',
                    'coach_service_id',
                    'reviewer_name',
                    'rating',
                    'title',
                    'body',
                    'submitted_at',
                    'coach_reply',
                    'coach_replied_at',
                ]),
        ]);

        $approvedReviews = $coach->reviews()->approved();
        $firstService = $coach->services->first();
        $acceptsBookings = $coach->acceptsBookings();

        return Inertia::render('coaches/show', [
            'branding' => SiteBranding::current(),
            'navPages' => ContentPage::query()
                ->published()
                ->ordered()
                ->where('slug', '!=', ContentPage::SLUG_HOME)
                ->get(['title', 'slug', 'nav_label']),
            'coach' => $coach,
            'acceptsBookings' => $acceptsBookings,
            'contactChannels' => $coach->contactChannels(),
            'openDays' => $acceptsBookings && $firstService ? $this->availability->openDays($coach, $firstService) : [],
            'reviewSummary' => [
                'count' => (clone $approvedReviews)->count(),
                'average' => round((float) (clone $approvedReviews)->avg('rating'), 1),
            ],
            'preview' => $preview,
        ]);
    }
}
