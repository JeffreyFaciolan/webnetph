<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ReviewStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateCoachReviewModerationRequest;
use App\Models\CoachReview;
use App\Services\ReviewService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/reviews', [
            'summary' => [
                'submitted' => CoachReview::query()->submitted()->count(),
                'pending' => CoachReview::query()->submitted()->where('status', ReviewStatus::Pending)->count(),
                'approved' => CoachReview::query()->approved()->count(),
                'hidden' => CoachReview::query()->submitted()->where('status', ReviewStatus::Hidden)->count(),
            ],
            'reviews' => CoachReview::query()
                ->submitted()
                ->with([
                    'booking:id,starts_at,ends_at,status',
                    'coachProfile:id,slug,display_name,location',
                    'coachService:id,name,duration_minutes,price',
                    'moderator:id,name,email',
                ])
                ->latest('submitted_at')
                ->get(),
            'statusOptions' => collect(ReviewStatus::cases())->map(fn (ReviewStatus $status) => [
                'value' => $status->value,
                'label' => $status->label(),
            ])->values(),
        ]);
    }

    public function update(UpdateCoachReviewModerationRequest $request, CoachReview $coachReview, ReviewService $reviews): RedirectResponse
    {
        $validated = $request->validated();

        $reviews->moderate(
            review: $coachReview,
            status: ReviewStatus::from($validated['status']),
            moderator: $request->user(),
            notes: $validated['moderation_notes'] ?? null,
        );

        return to_route('admin.reviews.index')->with('success', 'Review moderation updated.');
    }
}
