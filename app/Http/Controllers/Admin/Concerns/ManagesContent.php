<?php

namespace App\Http\Controllers\Admin\Concerns;

use App\Enums\ContentStatus;
use App\Models\Media;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

trait ManagesContent
{
    /**
     * Status + publish date from the editor form. "Publish" with a future
     * date schedules the item; "Publish" without a date publishes now.
     *
     * @param  array<string, mixed>  $validated
     * @param  Model|class-string<Model>  $subject  The model being edited, or its class when creating.
     * @return array{status: ContentStatus, published_at: Carbon|null}
     */
    protected function publishingAttributes(array $validated, Model|string $subject): array
    {
        $status = ContentStatus::from($validated['status'] ?? ContentStatus::Draft->value);

        if ($status === ContentStatus::Published && $subject instanceof Model) {
            Gate::authorize('publish', $subject);
        }

        $publishedAt = filled($validated['published_at'] ?? null) ? Carbon::parse($validated['published_at']) : null;

        if ($status === ContentStatus::Published && $publishedAt === null) {
            $publishedAt = now();
        }

        return ['status' => $status, 'published_at' => $publishedAt];
    }

    /**
     * @return array<string, mixed>
     */
    protected function publishingRules(): array
    {
        return [
            'status' => ['required', 'in:draft,published'],
            'published_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @param  class-string<Model>  $modelClass
     */
    protected function uniqueSlug(string $modelClass, ?string $slug, string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($slug ?: $source) ?: Str::lower(Str::random(8));
        $base = Str::limit($base, 180, '');
        $candidate = $base;
        $suffix = 2;

        while ($modelClass::query()
            ->where('slug', $candidate)
            ->when($ignoreId, fn ($query) => $query->whereKeyNot($ignoreId))
            ->exists()) {
            $candidate = "{$base}-{$suffix}";
            $suffix++;
        }

        return $candidate;
    }

    /**
     * Picker value for an image field: {id, url, alt} or null.
     *
     * @return array<string, mixed>|null
     */
    protected function mediaValue(?Media $media): ?array
    {
        return $media ? ['id' => $media->id, 'url' => $media->url, 'alt' => $media->alt_text, 'name' => $media->original_name] : null;
    }

    /**
     * Common columns for admin list screens.
     *
     * @return array<string, mixed>
     */
    protected function listItem(Model $model, string $title, ?string $publicUrl = null, ?Media $thumbnail = null): array
    {
        return [
            'id' => $model->getKey(),
            'title' => $title,
            'status' => $model->publication_state,
            'published_at' => $model->published_at?->toIso8601String(),
            'updated_at' => $model->updated_at?->toIso8601String(),
            'sort_order' => $model->sort_order,
            'public_url' => method_exists($model, 'isLive') && $model->isLive() ? $publicUrl : null,
            'thumbnail' => $thumbnail?->url,
        ];
    }

    /**
     * Fields every edit form shares.
     *
     * @return array<string, mixed>
     */
    protected function publishingValues(?Model $model): array
    {
        return [
            'status' => $model?->status?->value ?? ContentStatus::Draft->value,
            'state' => $model?->publication_state ?? 'draft',
            'published_at' => $model?->published_at?->format('Y-m-d\TH:i'),
            'created_at' => $model?->created_at?->toIso8601String(),
            'updated_at' => $model?->updated_at?->toIso8601String(),
            'updated_by' => $model?->updater?->name,
        ];
    }
}
