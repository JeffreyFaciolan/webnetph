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
use Inertia\Inertia;
use Inertia\Response;

/**
 * Products and Services: index of categories, category pages and detail pages.
 */
class OfferingController extends Controller
{
    public function index(): Response
    {
        $categories = ProductCategory::query()
            ->published()
            ->with(['image', 'products' => fn ($query) => $query->published()->with(['image', 'category'])->ordered()])
            ->ordered()
            ->get();

        return Inertia::render('site/offerings/index', [
            'categories' => $categories->map(fn (ProductCategory $category) => [
                ...Present::category($category),
                'products' => $category->products->map(fn (Product $product) => Present::productCard($product))->all(),
            ])->all(),
            'seo' => Seo::make(
                title: 'Products and Services',
                canonical: route('offerings.index'),
            ),
        ]);
    }

    public function category(ProductCategory $category): Response
    {
        abort_unless($category->isLive(), 404);

        return $this->renderCategory($category);
    }

    public function renderCategory(ProductCategory $category, bool $preview = false): Response
    {
        $products = $category->products()
            ->when(! $preview, fn (Builder $query) => $query->published())
            ->with(['image', 'category'])
            ->ordered()
            ->get();

        return Inertia::render('site/offerings/category', [
            'category' => [
                ...Present::category($category),
                'description_html' => Markdown::toHtml($category->description),
            ],
            'products' => $products->map(fn (Product $product) => Present::productCard($product))->all(),
            'preview' => $preview,
            'seo' => Seo::make(
                title: $category->meta_title ?: $category->name,
                description: $category->meta_description ?: $category->summary ?: Markdown::toPlainText($category->description),
                image: $category->ogImage ?? $category->image,
                canonical: $category->publicUrl(),
                noindex: $preview,
            ),
        ]);
    }

    public function show(ProductCategory $category, Product $product): Response
    {
        abort_unless($category->isLive() && $product->isLive(), 404);

        return $this->renderProduct($product);
    }

    public function renderProduct(Product $product, bool $preview = false): Response
    {
        $product->load(['category', 'image', 'gallery', 'ogImage']);

        $projects = $product->projects()
            ->when(! $preview, fn (Builder $query) => $query->published())
            ->with('image')
            ->ordered()
            ->limit(3)
            ->get();

        $related = Product::query()
            ->where('product_category_id', $product->product_category_id)
            ->whereKeyNot($product->id)
            ->when(! $preview, fn (Builder $query) => $query->published())
            ->with(['image', 'category'])
            ->ordered()
            ->limit(3)
            ->get();

        return Inertia::render('site/offerings/show', [
            'product' => Present::productDetail($product),
            'projects' => $projects->map(fn (Project $project) => Present::projectCard($project))->all(),
            'related' => $related->map(fn (Product $item) => Present::productCard($item))->all(),
            'preview' => $preview,
            'seo' => Seo::make(
                title: $product->meta_title ?: $product->title,
                description: $product->meta_description ?: $product->summary ?: Markdown::toPlainText($product->body),
                image: $product->ogImage ?? $product->image,
                canonical: $product->publicUrl(),
                type: 'article',
                noindex: $preview,
            ),
        ]);
    }
}
