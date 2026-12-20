<?php

namespace App\Support;

use App\Models\Media;
use App\Models\Partner;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Project;
use App\Models\TeamMember;

/**
 * Shapes models into the arrays public pages receive. Only fields meant for
 * visitors are exposed (no author ids, no draft metadata).
 */
class Present
{
    /**
     * @return array<string, mixed>|null
     */
    public static function image(?Media $media, ?string $fallbackAlt = null): ?array
    {
        return $media?->toImage($fallbackAlt);
    }

    /**
     * @return array<string, mixed>
     */
    public static function category(ProductCategory $category): array
    {
        return [
            'id' => $category->id,
            'name' => $category->name,
            'slug' => $category->slug,
            'summary' => $category->summary,
            'url' => $category->publicUrl(),
            'image' => self::image($category->image, $category->name),
            'products_count' => $category->products_count ?? null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function productCard(Product $product): array
    {
        return [
            'id' => $product->id,
            'type' => $product->type->value,
            'type_label' => $product->type->label(),
            'title' => $product->title,
            'slug' => $product->slug,
            'summary' => $product->summary,
            'url' => $product->publicUrl(),
            'image' => self::image($product->image, $product->title),
            'category' => $product->relationLoaded('category') ? ['name' => $product->category->name, 'url' => $product->category->publicUrl()] : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function productDetail(Product $product): array
    {
        return [
            ...self::productCard($product),
            'body_html' => Markdown::toHtml($product->body),
            'gallery' => $product->gallery->map(fn (Media $media) => $media->toImage($product->title))->values()->all(),
            'inquiry_url' => route('contact', ['product' => $product->slug]).'#inquiry',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function projectCard(Project $project): array
    {
        return [
            'id' => $project->id,
            'title' => $project->title,
            'slug' => $project->slug,
            'client_name' => $project->client_name,
            'industry' => $project->industry,
            'summary' => $project->summary,
            'completed_on' => $project->completed_on?->format('F Y'),
            'url' => $project->publicUrl(),
            'image' => self::image($project->image, $project->title),
        ];
    }

    /**
     * @param  iterable<Product>|null  $visibleProducts
     * @return array<string, mixed>
     */
    public static function projectDetail(Project $project, ?iterable $visibleProducts = null): array
    {
        return [
            ...self::projectCard($project),
            'project_url' => $project->project_url,
            'challenge_html' => Markdown::toHtml($project->challenge),
            'solution_html' => Markdown::toHtml($project->solution),
            'outcome_html' => Markdown::toHtml($project->outcome),
            'gallery' => $project->gallery->map(fn (Media $media) => $media->toImage($project->title))->values()->all(),
            'products' => collect($visibleProducts ?? [])
                ->map(fn (Product $product) => ['title' => $product->title, 'url' => $product->publicUrl()])
                ->values()
                ->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function partner(Partner $partner): array
    {
        return [
            'id' => $partner->id,
            'name' => $partner->name,
            'partner_type' => $partner->partner_type,
            'description' => $partner->description,
            'website_url' => $partner->website_url,
            'logo' => self::image($partner->logo, $partner->name.' logo'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function teamMember(TeamMember $member): array
    {
        return [
            'id' => $member->id,
            'name' => $member->name,
            'position' => $member->position,
            'bio' => $member->bio,
            'profile_url' => $member->profile_url,
            'photo' => self::image($member->photo, $member->name),
        ];
    }
}
