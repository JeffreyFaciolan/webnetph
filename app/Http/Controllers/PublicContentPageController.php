<?php

namespace App\Http\Controllers;

use App\Models\ContentPage;
use App\Models\SiteBranding;
use Inertia\Inertia;
use Inertia\Response;

class PublicContentPageController extends Controller
{
    public function show(ContentPage $contentPage): Response
    {
        abort_unless($contentPage->is_published && $contentPage->published_at, 404);
        abort_if($contentPage->slug === ContentPage::SLUG_HOME, 404);

        return Inertia::render('pages/show', [
            'branding' => SiteBranding::current(),
            'navPages' => ContentPage::query()
                ->published()
                ->ordered()
                ->where('slug', '!=', ContentPage::SLUG_HOME)
                ->get(['title', 'slug', 'nav_label']),
            'page' => $contentPage->only([
                'title',
                'slug',
                'nav_label',
                'hero_title',
                'hero_subtitle',
                'excerpt',
                'body',
            ]),
        ]);
    }
}