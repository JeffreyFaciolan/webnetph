<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\Partner;
use App\Models\Product;
use App\Models\Project;
use App\Support\PageTemplates;
use App\Support\Present;
use App\Support\Seo;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        return $this->render(Page::findByKey(Page::KEY_HOME));
    }

    /**
     * The home page always renders. If its CMS record is missing or not
     * published, the CMS-written copy is left out and every list section shows.
     */
    public function render(?Page $page, bool $preview = false): Response
    {
        $usable = $page && ($preview || $page->isLive());
        $sections = $usable ? PageTemplates::present($page) : [];
        $show = fn (string $section): bool => ! $usable || (bool) ($sections[$section]['enabled'] ?? false);

        $offerings = $show('featured_offerings')
            ? ($preview ? Product::query() : Product::query()->visible())
                ->where('is_featured', true)->with(['category', 'image'])->ordered()->limit(6)->get()
            : collect();

        $projects = $show('featured_projects')
            ? ($preview ? Project::query() : Project::query()->published())
                ->where('is_featured', true)->with('image')->ordered()->limit(6)->get()
            : collect();

        $partners = $show('partners')
            ? ($preview ? Partner::query() : Partner::query()->published())
                ->where('is_featured', true)->with('logo')->ordered()->limit(12)->get()
            : collect();

        return Inertia::render('site/home', [
            'sections' => $sections,
            'show' => [
                'intro' => $usable && $show('intro'),
                'featured_offerings' => $show('featured_offerings'),
                'featured_projects' => $show('featured_projects'),
                'partners' => $show('partners'),
                'contact_cta' => $show('contact_cta'),
            ],
            'offerings' => $offerings->map(fn (Product $product) => Present::productCard($product))->all(),
            'projects' => $projects->map(fn (Project $project) => Present::projectCard($project))->all(),
            'partners' => $partners->map(fn (Partner $partner) => Present::partner($partner))->all(),
            'preview' => $preview,
            'seo' => Seo::make(
                title: $page?->meta_title,
                description: $page?->meta_description ?: $page?->summary,
                image: $page?->ogImage,
                canonical: route('home'),
                noindex: $preview,
                jsonLd: [
                    Seo::organization(),
                    ['@context' => 'https://schema.org', '@type' => 'WebSite', 'name' => Seo::organization()['name'], 'url' => url('/')],
                ],
                isHome: true,
            ),
        ]);
    }
}
