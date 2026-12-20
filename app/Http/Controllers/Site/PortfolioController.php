<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Project;
use App\Support\Markdown;
use App\Support\Present;
use App\Support\Seo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PortfolioController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'industry' => trim((string) $request->query('industry', '')),
            'category' => trim((string) $request->query('category', '')),
        ];

        $projects = Project::query()
            ->published()
            ->with('image')
            ->when($filters['q'] !== '', function (Builder $query) use ($filters): void {
                $term = '%'.addcslashes(mb_substr($filters['q'], 0, 100), '%_\\').'%';
                $query->where(fn (Builder $query) => $query
                    ->where('title', 'like', $term)
                    ->orWhere('summary', 'like', $term)
                    ->orWhere('client_name', 'like', $term)
                    ->orWhere('industry', 'like', $term));
            })
            ->when($filters['industry'] !== '', fn (Builder $query) => $query->where('industry', $filters['industry']))
            ->when($filters['category'] !== '', fn (Builder $query) => $query->whereHas(
                'products',
                fn (Builder $products) => $products->published()->whereHas(
                    'category',
                    fn (Builder $category) => $category->published()->where('slug', $filters['category']),
                ),
            ))
            ->ordered()
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Project $project) => Present::projectCard($project));

        $industries = Project::query()->published()->whereNotNull('industry')->distinct()->orderBy('industry')->pluck('industry');

        $categories = ProductCategory::query()
            ->published()
            ->whereHas('products', fn (Builder $products) => $products->published()->whereHas('projects', fn (Builder $projects) => $projects->published()))
            ->ordered()
            ->get(['id', 'name', 'slug'])
            ->map(fn (ProductCategory $category) => ['name' => $category->name, 'slug' => $category->slug]);

        $isFiltered = collect($filters)->filter()->isNotEmpty() || $request->integer('page') > 1;

        return Inertia::render('site/portfolio/index', [
            'projects' => $projects,
            'filters' => $filters,
            'industries' => $industries,
            'categories' => $categories,
            'seo' => Seo::make(
                title: 'Portfolio',
                canonical: route('portfolio.index'),
                // Filtered/paged listings are thin duplicates; keep them out of the index.
                noindex: $isFiltered,
            ),
        ]);
    }

    public function show(Project $project): Response
    {
        abort_unless($project->isLive(), 404);

        return $this->renderProject($project);
    }

    public function renderProject(Project $project, bool $preview = false): Response
    {
        $project->load(['image', 'gallery', 'ogImage']);

        $products = $project->products()
            ->when(! $preview, fn (Builder $query) => $query->visible())
            ->with('category')
            ->ordered()
            ->get();

        $related = Project::query()
            ->whereKeyNot($project->id)
            ->when(! $preview, fn (Builder $query) => $query->published())
            ->when($project->industry, fn (Builder $query) => $query->where('industry', $project->industry))
            ->with('image')
            ->ordered()
            ->limit(3)
            ->get();

        return Inertia::render('site/portfolio/show', [
            'project' => Present::projectDetail($project, $products->filter(fn (Product $product) => $product->category !== null)),
            'related' => $related->map(fn (Project $item) => Present::projectCard($item))->all(),
            'preview' => $preview,
            'seo' => Seo::make(
                title: $project->meta_title ?: $project->title,
                description: $project->meta_description ?: $project->summary ?: Markdown::toPlainText($project->challenge),
                image: $project->ogImage ?? $project->image,
                canonical: $project->publicUrl(),
                type: 'article',
                noindex: $preview,
            ),
        ]);
    }
}
