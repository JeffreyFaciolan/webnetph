<?php

namespace App\Http\Controllers\Coach;

use App\Http\Controllers\Controller;
use App\Http\Requests\Coach\UpdateCoachReviewReplyRequest;
use App\Models\CoachReview;
use App\Services\ReviewService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    public function index(Request $request): Response
    {
        $profile = $request->user()->coachProfile()->firstOrFail();

        $reviews = CoachReview::query()
            ->whereBelongsTo($profile, 'coachProfile')
            ->submitted()
            ->with([
                'booking:id,starts_at,ends_at,status',
                'coachService:id,name,duration_minutes,price',
            ])
            ->latest('submitted_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('coach/reviews', [
            'reviews' => $reviews,
            'summary' => [
                'submitted' => CoachReview::query()->whereBelongsTo($profile, 'coachProfile')->submitted()->count(),
                'approved' => CoachReview::query()->whereBelongsTo($profile, 'coachProfile')->approved()->count(),
                'averageRating' => round((float) CoachReview::query()->whereBelongsTo($profile, 'coachProfile')->approved()->avg('rating'), 1),
            ],
        ]);
    }

    public function reply(UpdateCoachReviewReplyRequest $request, CoachReview $coachReview, ReviewService $reviews): RedirectResponse
    {
        $profile = $request->user()->coachProfile()->firstOrFail();

        abort_unless((int) $coachReview->coach_profile_id === (int) $profile->id, 403);

        $reviews->reply($coachReview, $request->validated('coach_reply'));

        return to_route('coach.reviews.index')->with('success', 'Reply saved.');
    }
}
