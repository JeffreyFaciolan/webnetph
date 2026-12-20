<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ProductType;
use App\Models\Media;
use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

/**
 * @extends ContentResourceController<Product>
 */
class ProductController extends ContentResourceController
{
    protected function modelClass(): string
    {
        return Product::class;
    }

    protected function routeName(): string
    {
        return 'products';
    }

    protected function typeKey(): string
    {
        return 'products';
    }

    protected function label(): string
    {
        return 'Product or service';
    }

    protected function listQuery(): Builder
    {
        return Product::query()->with(['category', 'image'])->ordered();
    }

    protected function rules(?Model $model): array
    {
        return [
            'product_category_id' => ['required', 'integer', Rule::exists(ProductCategory::class, 'id')],
            'type' => ['required', Rule::enum(ProductType::class)],
            'title' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:190', 'alpha_dash:ascii'],
            'summary' => ['nullable', 'string', 'max:500'],
            'body' => ['nullable', 'string', 'max:50000'],
            'image_id' => ['nullable', 'integer', Rule::exists(Media::class, 'id')],
            'gallery_ids' => ['nullable', 'array', 'max:20'],
            'gallery_ids.*' => ['integer', Rule::exists(Media::class, 'id')],
            'is_featured' => ['boolean'],
            'meta_title' => ['nullable', 'string', 'max:120'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'og_image_id' => ['nullable', 'integer', Rule::exists(Media::class, 'id')],
        ];
    }

    protected function fill(Model $model, array $data): void
    {
        $model->fill([
            ...collect($data)->only(['product_category_id', 'type', 'title', 'summary', 'body', 'image_id', 'meta_title', 'meta_description', 'og_image_id'])->all(),
            'is_featured' => (bool) ($data['is_featured'] ?? false),
            'slug' => $this->uniqueSlug(Product::class, $data['slug'] ?? null, $data['title'], $model->getKey()),
        ]);
    }

    protected function afterSave(Model $model, array $data): void
    {
        $model->gallery()->sync(collect($data['gallery_ids'] ?? [])->values()->mapWithKeys(fn ($id, $index) => [(int) $id => ['sort_order' => $index]])->all());
    }

    protected function listRow(Model $model): array
    {
        return [
            ...$this->listItem($model, $model->title, $model->category?->isLive() ? $model->publicUrl() : null, $model->image),
            'meta' => trim(($model->category?->name ?? 'No category').' · '.$model->type->label()),
            'featured' => $model->is_featured,
        ];
    }

    protected function formValues(?Model $model): array
    {
        $model?->loadMissing(['image', 'gallery', 'ogImage', 'updater']);

        return [
            'product_category_id' => $model?->product_category_id,
            'type' => $model?->type->value ?? ProductType::Service->value,
            'title' => $model?->title ?? '',
            'slug' => $model?->slug ?? '',
            'summary' => $model?->summary ?? '',
            'body' => $model?->body ?? '',
            'image' => $this->mediaValue($model?->image),
            'gallery' => $model ? $model->gallery->map(fn (Media $media) => $this->mediaValue($media))->values()->all() : [],
            'is_featured' => (bool) $model?->is_featured,
            'meta_title' => $model?->meta_title ?? '',
            'meta_description' => $model?->meta_description ?? '',
            'og_image' => $this->mediaValue($model?->ogImage),
        ];
    }

    protected function formOptions(?Model $model): array
    {
        return [
            'categories' => ProductCategory::query()->ordered()->get(['id', 'name', 'status', 'published_at'])
                ->map(fn (ProductCategory $category) => ['value' => $category->id, 'label' => $category->name.($category->isLive() ? '' : ' (not published)')])
                ->values(),
            'types' => collect(ProductType::cases())->map(fn (ProductType $type) => ['value' => $type->value, 'label' => $type->label()])->values(),
        ];
    }
}
