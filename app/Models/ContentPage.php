<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContentPage extends Model
{
    /** @use HasFactory<\Database\Factories\ContentPageFactory> */
    use HasFactory;

    public const SLUG_HOME = 'home';

    public const SLUG_ABOUT = 'about';

    public const SLUG_CONTACT = 'contact';

    public const SLUG_PRIVACY = 'privacy';

    protected $fillable = [
        'title',
        'slug',
        'nav_label',
        'hero_title',
        'hero_subtitle',
        'excerpt',
        'body',
        'sort_order',
        'is_published',
        'published_at',
        'updated_by',
    ];

    protected $attributes = [
        'sort_order' => 0,
        'is_published' => false,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_published' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true)
            ->whereNotNull('published_at');
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('title');
    }
}