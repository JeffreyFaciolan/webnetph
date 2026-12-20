<?php

namespace App\Http\Controllers\Admin;

use App\Models\Media;
use App\Models\ProductCategory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

/**
 * @extends ContentResourceController<ProductCategory>
 */
class ProductCategoryController extends ContentResourceController
{
    protected function modelClass(): string
    {
        return ProductCategory::class;
    }

    protected function routeName(): string
    {
        return 'categories';
    }

    protected function typeKey(): string
    {
        return 'categories';
    }

    protected function label(): string
    {
        return 'Category';
    }

    protected function listQuery(): Builder
    {
        return ProductCategory::query()->with('image')->withCount('products')->ordered();
    }

    protected function rules(?Model $model): array
    {
        return [
            'name' => ['required', 'string', 'max:160'],
            'slug' => ['nullable', 'string', 'max:190', 'alpha_dash:ascii'],
            'summary' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string', 'max:20000'],
            'image_id' => ['nullable', 'integer', Rule::exists(Media::class, 'id')],
            'meta_title' => ['nullable', 'string', 'max:120'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'og_image_id' => ['nullable', 'integer', Rule::exists(Media::class, 'id')],
        ];
    }

    protected function fill(Model $model, array $data): void
    {
        $model->fill([
            ...collect($data)->only(['name', 'summary', 'description', 'image_id', 'meta_title', 'meta_description', 'og_image_id'])->all(),
            'slug' => $this->uniqueSlug(ProductCategory::class, $data['slug'] ?? null, $data['name'], $model->getKey()),
        ]);
    }

    protected function listRow(Model $model): array
    {
        return [
            ...$this->listItem($model, $model->name, $model->publicUrl(), $model->image),
            'meta' => $model->products_count.' '.str('item')->plural($model->products_count),
        ];
    }

    protected function formValues(?Model $model): array
    {
        $model?->loadMissing(['image', 'ogImage', 'updater']);

        return [
            'name' => $model?->name ?? '',
            'slug' => $model?->slug ?? '',
            'summary' => $model?->summary ?? '',
            'description' => $model?->description ?? '',
            'image' => $this->mediaValue($model?->image),
            'meta_title' => $model?->meta_title ?? '',
            'meta_description' => $model?->meta_description ?? '',
            'og_image' => $this->mediaValue($model?->ogImage),
        ];
    }

    public function destroy(Request $request, string $id): RedirectResponse
    {
        $category = $this->find($id);
        Gate::authorize('delete', $category);

        if ($category->products()->exists()) {
            return back()->with('error', 'Move or delete the products in this category before deleting it.');
        }

        return parent::destroy($request, $id);
    }
}
