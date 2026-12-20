<?php

namespace App\Http\Controllers\Admin;

use App\Models\Media;
use App\Models\Partner;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

/**
 * @extends ContentResourceController<Partner>
 */
class PartnerController extends ContentResourceController
{
    protected function modelClass(): string
    {
        return Partner::class;
    }

    protected function routeName(): string
    {
        return 'partners';
    }

    protected function typeKey(): string
    {
        return 'partners';
    }

    protected function label(): string
    {
        return 'Partner';
    }

    protected function listQuery(): Builder
    {
        return Partner::query()->with('logo')->ordered();
    }

    protected function rules(?Model $model): array
    {
        return [
            'name' => ['required', 'string', 'max:160'],
            'partner_type' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:2000'],
            'website_url' => ['nullable', 'url:http,https', 'max:255'],
            'logo_id' => ['nullable', 'integer', Rule::exists(Media::class, 'id')],
            'is_featured' => ['boolean'],
        ];
    }

    protected function fill(Model $model, array $data): void
    {
        $model->fill([
            ...collect($data)->only(['name', 'partner_type', 'description', 'website_url', 'logo_id'])->all(),
            'is_featured' => (bool) ($data['is_featured'] ?? false),
        ]);
    }

    protected function listRow(Model $model): array
    {
        return [
            ...$this->listItem($model, $model->name, route('partners'), $model->logo),
            'meta' => $model->partner_type,
            'featured' => $model->is_featured,
        ];
    }

    protected function formValues(?Model $model): array
    {
        $model?->loadMissing(['logo', 'updater']);

        return [
            'name' => $model?->name ?? '',
            'partner_type' => $model?->partner_type ?? '',
            'description' => $model?->description ?? '',
            'website_url' => $model?->website_url ?? '',
            'logo' => $this->mediaValue($model?->logo),
            'is_featured' => (bool) $model?->is_featured,
        ];
    }
}
