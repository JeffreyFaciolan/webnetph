<?php

namespace App\Http\Controllers\Admin;

use App\Models\Media;
use App\Models\Product;
use App\Models\Project;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

/**
 * @extends ContentResourceController<Project>
 */
class ProjectController extends ContentResourceController
{
    protected function modelClass(): string
    {
        return Project::class;
    }

    protected function routeName(): string
    {
        return 'projects';
    }

    protected function typeKey(): string
    {
        return 'projects';
    }

    protected function label(): string
    {
        return 'Project';
    }

    protected function listQuery(): Builder
    {
        return Project::query()->with('image')->ordered();
    }

    protected function rules(?Model $model): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:190', 'alpha_dash:ascii'],
            'client_name' => ['nullable', 'string', 'max:160'],
            'industry' => ['nullable', 'string', 'max:100'],
            'completed_on' => ['nullable', 'date'],
            'project_url' => ['nullable', 'url:http,https', 'max:255'],
            'summary' => ['nullable', 'string', 'max:500'],
            'challenge' => ['nullable', 'string', 'max:20000'],
            'solution' => ['nullable', 'string', 'max:20000'],
            'outcome' => ['nullable', 'string', 'max:20000'],
            'image_id' => ['nullable', 'integer', Rule::exists(Media::class, 'id')],
            'gallery_ids' => ['nullable', 'array', 'max:30'],
            'gallery_ids.*' => ['integer', Rule::exists(Media::class, 'id')],
            'product_ids' => ['nullable', 'array'],
            'product_ids.*' => ['integer', Rule::exists(Product::class, 'id')],
            'is_featured' => ['boolean'],
            'meta_title' => ['nullable', 'string', 'max:120'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'og_image_id' => ['nullable', 'integer', Rule::exists(Media::class, 'id')],
        ];
    }

    protected function fill(Model $model, array $data): void
    {
        $model->fill([
            ...collect($data)->only([
                'title', 'client_name', 'industry', 'completed_on', 'project_url', 'summary',
                'challenge', 'solution', 'outcome', 'image_id', 'meta_title', 'meta_description', 'og_image_id',
            ])->all(),
            'is_featured' => (bool) ($data['is_featured'] ?? false),
            'slug' => $this->uniqueSlug(Project::class, $data['slug'] ?? null, $data['title'], $model->getKey()),
        ]);
    }

    protected function afterSave(Model $model, array $data): void
    {
        $model->gallery()->sync(collect($data['gallery_ids'] ?? [])->values()->mapWithKeys(fn ($id, $index) => [(int) $id => ['sort_order' => $index]])->all());
        $model->products()->sync(collect($data['product_ids'] ?? [])->map(fn ($id) => (int) $id)->all());
    }

    protected function listRow(Model $model): array
    {
        return [
            ...$this->listItem($model, $model->title, $model->publicUrl(), $model->image),
            'meta' => collect([$model->client_name, $model->industry])->filter()->implode(' · ') ?: null,
            'featured' => $model->is_featured,
        ];
    }

    protected function formValues(?Model $model): array
    {
        $model?->loadMissing(['image', 'gallery', 'ogImage', 'products', 'updater']);

        return [
            'title' => $model?->title ?? '',
            'slug' => $model?->slug ?? '',
            'client_name' => $model?->client_name ?? '',
            'industry' => $model?->industry ?? '',
            'completed_on' => $model?->completed_on?->format('Y-m-d') ?? '',
            'project_url' => $model?->project_url ?? '',
            'summary' => $model?->summary ?? '',
            'challenge' => $model?->challenge ?? '',
            'solution' => $model?->solution ?? '',
            'outcome' => $model?->outcome ?? '',
            'image' => $this->mediaValue($model?->image),
            'gallery' => $model ? $model->gallery->map(fn (Media $media) => $this->mediaValue($media))->values()->all() : [],
            'product_ids' => $model ? $model->products->pluck('id')->all() : [],
            'is_featured' => (bool) $model?->is_featured,
            'meta_title' => $model?->meta_title ?? '',
            'meta_description' => $model?->meta_description ?? '',
            'og_image' => $this->mediaValue($model?->ogImage),
        ];
    }

    protected function formOptions(?Model $model): array
    {
        return [
            'products' => Product::query()->with('category:id,name')->ordered()->get(['id', 'title', 'product_category_id'])
                ->map(fn (Product $product) => ['value' => $product->id, 'label' => $product->title, 'group' => $product->category?->name])
                ->values(),
            'industries' => Project::query()->whereNotNull('industry')->distinct()->orderBy('industry')->pluck('industry'),
        ];
    }
}
