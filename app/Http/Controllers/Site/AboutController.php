<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\TeamMember;
use App\Support\PageTemplates;
use App\Support\Present;
use App\Support\Seo;
use Inertia\Inertia;
use Inertia\Response;

class AboutController extends Controller
{
    public function __invoke(): Response
    {
        $page = Page::query()->published()->where('key', Page::KEY_ABOUT)->first();

        abort_unless($page, 404);

        return $this->render($page);
    }

    public function render(Page $page, bool $preview = false): Response
    {
        $sections = PageTemplates::present($page);
        $team = ($sections['team']['enabled'] ?? false)
            ? ($preview ? TeamMember::query() : TeamMember::query()->published())->with('photo')->ordered()->get()
            : collect();

        return Inertia::render('site/about', [
            'page' => ['title' => $page->title],
            'sections' => $sections,
            'team' => $team->map(fn (TeamMember $member) => Present::teamMember($member))->all(),
            'preview' => $preview,
            'seo' => Seo::make(
                title: $page->meta_title ?: $page->title,
                description: $page->meta_description ?: $page->summary,
                image: $page->ogImage,
                canonical: route('about'),
                noindex: $preview,
            ),
        ]);
    }
}
