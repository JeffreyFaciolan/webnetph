<?php

namespace App\Http\Controllers\Admin;

use App\Models\Media;
use App\Models\TeamMember;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

/**
 * @extends ContentResourceController<TeamMember>
 */
class TeamMemberController extends ContentResourceController
{
    protected function modelClass(): string
    {
        return TeamMember::class;
    }

    protected function routeName(): string
    {
        return 'team';
    }

    protected function typeKey(): string
    {
        return 'team';
    }

    protected function label(): string
    {
        return 'Team member';
    }

    protected function listQuery(): Builder
    {
        return TeamMember::query()->with('photo')->ordered();
    }

    protected function rules(?Model $model): array
    {
        return [
            'name' => ['required', 'string', 'max:160'],
            'position' => ['nullable', 'string', 'max:160'],
            'bio' => ['nullable', 'string', 'max:2000'],
            'profile_url' => ['nullable', 'url:http,https', 'max:255'],
            'photo_id' => ['nullable', 'integer', Rule::exists(Media::class, 'id')],
        ];
    }

    protected function fill(Model $model, array $data): void
    {
        $model->fill(collect($data)->only(['name', 'position', 'bio', 'profile_url', 'photo_id'])->all());
    }

    protected function listRow(Model $model): array
    {
        return [
            ...$this->listItem($model, $model->name, route('about'), $model->photo),
            'meta' => $model->position,
        ];
    }

    protected function formValues(?Model $model): array
    {
        $model?->loadMissing(['photo', 'updater']);

        return [
            'name' => $model?->name ?? '',
            'position' => $model?->position ?? '',
            'bio' => $model?->bio ?? '',
            'profile_url' => $model?->profile_url ?? '',
            'photo' => $this->mediaValue($model?->photo),
        ];
    }
}
