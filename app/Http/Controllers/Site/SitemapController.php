<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\Partner;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Project;
use Illuminate\Http\Response;
use Illuminate\Support\Carbon;

/**
 * XML sitemap of published content only.
 */
class SitemapController extends Controller
{
    public function __invoke(): Response
    {
        $pages = Page::query()->published()->get(['id', 'key', 'template', 'slug', 'updated_at']);
        $latest = fn (iterable $items): ?Carbon => collect($items)->max('updated_at');

        $entries = collect()
            ->push(['loc' => route('home'), 'lastmod' => $pages->firstWhere('key', Page::KEY_HOME)?->updated_at]);

        if ($about = $pages->firstWhere('key', Page::KEY_ABOUT)) {
            $entries->push(['loc' => route('about'), 'lastmod' => $about->updated_at]);
        }

        $categories = ProductCategory::query()->published()->ordered()->get(['id', 'slug', 'updated_at']);
        $products = Product::query()->visible()->with('category:id,slug')->ordered()->get(['id', 'product_category_id', 'slug', 'updated_at']);
        $projects = Project::query()->published()->ordered()->get(['id', 'slug', 'updated_at']);

        $entries->push(['loc' => route('offerings.index'), 'lastmod' => $latest($products)]);
        $categories->each(fn (ProductCategory $category) => $entries->push(['loc' => $category->publicUrl(), 'lastmod' => $category->updated_at]));
        $products->each(fn (Product $product) => $entries->push(['loc' => $product->publicUrl(), 'lastmod' => $product->updated_at]));

        $entries->push(['loc' => route('portfolio.index'), 'lastmod' => $latest($projects)]);
        $projects->each(fn (Project $project) => $entries->push(['loc' => $project->publicUrl(), 'lastmod' => $project->updated_at]));

        $entries->push(['loc' => route('partners'), 'lastmod' => Partner::query()->published()->max('updated_at')]);
        $entries->push(['loc' => route('contact'), 'lastmod' => $pages->firstWhere('key', Page::KEY_CONTACT)?->updated_at]);

        $pages->where('template', Page::TEMPLATE_LEGAL)
            ->each(fn (Page $page) => $entries->push(['loc' => route('pages.show', $page->slug), 'lastmod' => $page->updated_at]));

        return response()
            ->view('sitemap', ['entries' => $entries->map(fn (array $entry) => [
                'loc' => $entry['loc'],
                'lastmod' => $entry['lastmod'] ? Carbon::parse($entry['lastmod'])->toAtomString() : null,
            ])])
            ->header('Content-Type', 'application/xml; charset=UTF-8');
    }
}
