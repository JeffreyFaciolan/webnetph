<?php

namespace App\Http\Controllers;

use App\Models\CoachProfile;
use App\Models\ContentPage;
use App\Models\OjtProgram;
use App\Models\SiteBranding;
use Inertia\Inertia;
use Inertia\Response;

class PublicOjtProgramController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('welcome', [
            'branding' => SiteBranding::current(),
            'homePage' => ContentPage::query()
                ->published()
                ->where('slug', ContentPage::SLUG_HOME)
                ->first(),
            'navPages' => ContentPage::query()
                ->published()
                ->ordered()
                ->where('slug', '!=', ContentPage::SLUG_HOME)
                ->get(['title', 'slug', 'nav_label']),
            'coaches' => CoachProfile::query()
                ->select([
                    'id',
                    'user_id',
                    'slug',
                    'display_name',
                    'headline',
                    'bio',
                    'location',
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
                ->latest('published_at')
                ->limit(6)
                ->get(),
        ]);
    }

    public function show(OjtProgram $ojtProgram): Response
    {
        abort_unless($ojtProgram->is_published && $ojtProgram->published_at, 404);

        $ojtProgram->load('images');

        return Inertia::render('programs/show', [
            'branding' => SiteBranding::current(),
            'navPages' => ContentPage::query()
                ->published()
                ->ordered()
                ->where('slug', '!=', ContentPage::SLUG_HOME)
                ->get(['title', 'slug', 'nav_label']),
            'program' => [
                ...$ojtProgram->only([
                    'id',
                    'title',
                    'slug',
                    'summary',
                    'description',
                    'duration',
                    'delivery_mode',
                    'requirements',
                ]),
                'image_url' => $ojtProgram->image_url,
                'images' => $ojtProgram->images,
            ],
        ]);
    }
}