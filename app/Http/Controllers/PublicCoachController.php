<?php

namespace App\Http\Controllers;

use App\Http\Requests\PublicCoachDirectoryRequest;
use App\Models\CoachProfile;
use App\Models\ContentPage;
use App\Models\SiteBranding;
use App\Models\Sport;
use App\Services\AvailabilityService;
use App\Services\PhilippineLocationService;
use App\Services\ProfileAnalytics;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicCoachController extends Controller
{
    public function __construct(
        private readonly PhilippineLocationService $locations,
        private readonly AvailabilityService $availability,
        private readonly ProfileAnalytics $analytics,
    ) {}

    public function index(PublicCoachDirectoryRequest $request): Response
    {
        $filters = $request->validated();
        $province = $filters['province'] ?? '';
        $city = $filters['city'] ?? '';

        $coaches = CoachProfile::query()
            ->select([
                'id',
                'user_id',
                'slug',
                'display_name',
                'headline',
                'bio',
                'location',
                'location_province_code',
                'location_province',
                'location_city_code',
                'location_city',
                'years_experience',
                'accepts_online_sessions',
                'profile_photo_path',
                'published_at',
            ])
            ->publiclyVisible()
            ->with([
                'sports:id,name,slug',
                'services' => fn ($query) => $query->active()->ordered()->select([
                    'id',
                    'coach_profile_id',
                    'name',
                    'duration_minutes',
                    'price',
                    'is_active',
                    'sort_order',
                ]),
            ])
            ->when($filters['q'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('display_name', 'like', "%{$search}%")
                        ->orWhere('headline', 'like', "%{$search}%")
                        ->orWhere('bio', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%");
                });
            })
            ->when($filters['sport'] ?? null, function (Builder $query, string $sport): void {
                $query->whereHas('sports', fn (Builder $query) => $query->where('slug', $sport));
            })
            ->when($province, fn (Builder $query, string $code) => $this->scopeToLocation(
                $query,
                'location_province_code',
                $code,
                $this->locations->provinceName($code),
            ))
            ->when($city, fn (Builder $query, string $code) => $this->scopeToLocation(
                $query,
                'location_city_code',
                $code,
                $province === '' ? null : $this->locations->cityName($province, $code),
            ))
            ->when(array_key_exists('online', $filters), function (Builder $query) use ($filters): void {
                if ((bool) $filters['online']) {
                    $query->where('accepts_online_sessions', true);
                }
            })
            ->when(($filters['sort'] ?? 'latest') === 'name',
                fn (Builder $query) => $query->orderBy('display_name'),
                fn (Builder $query) => $query->latest('published_at')->orderBy('display_name'),
            )
            ->paginate(9)
            ->withQueryString();

        return Inertia::render('coaches/index', [
            'branding' => SiteBranding::current(),
            'navPages' => $this->navPages(),
            'coaches' => $coaches,
            'sports' => Sport::query()->active()->ordered()->get(['id', 'name', 'slug']),
            'filters' => [
                'q' => $filters['q'] ?? '',
                'sport' => $filters['sport'] ?? '',
                'province' => $province,
                'city' => $city,
                'online' => (bool) ($filters['online'] ?? false),
                'sort' => $filters['sort'] ?? 'latest',
            ],
        ]);
    }

    /**
     * Match on the structured PSGC code, falling back to the free-text
     * `location` label for profiles saved before the cascading pickers existed.
     */
    private function scopeToLocation(Builder $query, string $column, string $code, ?string $name): void
    {
        $query->where(function (Builder $query) use ($column, $code, $name): void {
            $query->where($column, $code);

            if ($name === null || $name === '') {
                return;
            }

            $query->orWhere(fn (Builder $query) => $query
                ->whereNull($column)
                ->where('location', 'like', "%{$name}%"));
        });
    }

    public function show(Request $request, string $slug): Response
    {
        $coach = CoachProfile::query()
            ->publiclyVisible()
            ->where('slug', $slug)
            ->with([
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
            ])
            ->firstOrFail([
                'id',
                'user_id',
                'slug',
                'display_name',
                'headline',
                'bio',
                'location',
                'phone',
                'contact_messenger',
                'contact_whatsapp',
                'contact_facebook',
                'contact_instagram',
                'contact_website',
                'years_experience',
                'accepts_online_sessions',
                'booking_mode',
                'profile_photo_path',
                'published_at',
            ]);

        $approvedReviews = $coach->reviews()->approved();
        $firstService = $coach->services->first();
        $acceptsBookings = $coach->acceptsBookings();

        $this->analytics->recordView($coach, $request);

        return Inertia::render('coaches/show', [
            'branding' => SiteBranding::current(),
            'navPages' => $this->navPages(),
            'coach' => $coach,
            'acceptsBookings' => $acceptsBookings,
            'contactChannels' => $coach->contactChannels(),
            'openDays' => $acceptsBookings && $firstService ? $this->availability->openDays($coach, $firstService) : [],
            'reviewSummary' => [
                'count' => (clone $approvedReviews)->count(),
                'average' => round((float) (clone $approvedReviews)->avg('rating'), 1),
            ],
        ]);
    }

    public function trackContact(Request $request, string $slug): JsonResponse
    {
        $coach = CoachProfile::query()->publiclyVisible()->where('slug', $slug)->firstOrFail();

        $this->analytics->recordContactReveal($coach, $request);

        return response()->json(['data' => $coach->contactChannels()]);
    }

    public function slots(Request $request, string $slug): JsonResponse
    {
        $coach = CoachProfile::query()->publiclyVisible()->where('slug', $slug)->firstOrFail();

        $validated = $request->validate([
            'service_id' => ['required', 'integer'],
        ]);

        $service = $coach->services()->active()->find($validated['service_id']);

        return response()->json([
            'data' => $service ? $this->availability->openDays($coach, $service) : [],
        ]);
    }

    private function navPages()
    {
        return ContentPage::query()
            ->published()
            ->ordered()
            ->where('slug', '!=', ContentPage::SLUG_HOME)
            ->get(['title', 'slug', 'nav_label']);
    }
}
