<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreGuestReviewRequest;
use App\Models\CoachReview;
use App\Models\ContentPage;
use App\Models\SiteBranding;
use App\Services\ReviewService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class GuestReviewController extends Controller
{
    public function show(string $token): Response
    {
        return Inertia::render('reviews/show', [
            'branding' => SiteBranding::current(),
            'navPages' => $this->navPages(),
            'review' => $this->review($token),
        ]);
    }

    public function store(StoreGuestReviewRequest $request, string $token, ReviewService $reviews): RedirectResponse
    {
        $reviews->submit($this->review($token), $request->validated());

        return to_route('reviews.show', $token)
            ->with('success', 'Thanks, your review was submitted for moderation.');
    }

    private function review(string $token): CoachReview
    {
        return CoachReview::query()
            ->where('public_token', $token)
            ->with([
                'booking:id,starts_at,ends_at,status',
                'coachProfile:id,slug,display_name,headline,location,profile_photo_path',
                'coachService:id,name,duration_minutes,price',
            ])
            ->firstOrFail();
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
