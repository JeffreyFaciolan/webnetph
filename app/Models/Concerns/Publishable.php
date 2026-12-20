<?php

namespace App\Models\Concerns;

use App\Enums\ContentStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Shared draft/published/scheduled behaviour for CMS content.
 *
 * An item is publicly visible only when status = published AND published_at
 * is set and not in the future. Every public query must go through
 * scopePublished(); that is the single rule that keeps drafts off the site.
 *
 * @property ContentStatus $status
 * @property Carbon|null $published_at
 */
trait Publishable
{
    public function initializePublishable(): void
    {
        $this->mergeCasts([
            'status' => ContentStatus::class,
            'published_at' => 'datetime',
            'sort_order' => 'integer',
        ]);

        $this->append('publication_state');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query
            ->where($this->qualifyColumn('status'), ContentStatus::Published->value)
            ->whereNotNull($this->qualifyColumn('published_at'))
            ->where($this->qualifyColumn('published_at'), '<=', now());
    }

    /**
     * Drafts plus items scheduled for a future date: the "awaiting publication" list.
     */
    public function scopeAwaitingPublication(Builder $query): Builder
    {
        return $query->where(function (Builder $query): void {
            $query->where($this->qualifyColumn('status'), ContentStatus::Draft->value)
                ->orWhere($this->qualifyColumn('published_at'), '>', now());
        });
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy($this->qualifyColumn('sort_order'))->orderBy($this->qualifyColumn('id'));
    }

    public function isLive(): bool
    {
        return $this->status === ContentStatus::Published
            && $this->published_at !== null
            && $this->published_at->lte(now());
    }

    /**
     * @return 'draft'|'scheduled'|'published'
     */
    public function getPublicationStateAttribute(): string
    {
        if ($this->status !== ContentStatus::Published) {
            return 'draft';
        }

        return $this->published_at !== null && $this->published_at->isFuture() ? 'scheduled' : 'published';
    }

    public function publish(?Carbon $at = null): void
    {
        $this->forceFill([
            'status' => ContentStatus::Published,
            'published_at' => $at ?? now(),
        ])->save();
    }

    public function unpublish(): void
    {
        $this->forceFill(['status' => ContentStatus::Draft])->save();
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public static function nextSortOrder(): int
    {
        return ((int) static::query()->max('sort_order')) + 1;
    }
}
