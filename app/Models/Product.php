<?php

namespace App\Models;

use App\Enums\ProductType;
use App\Models\Concerns\Publishable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphToMany;

/**
 * A product or service offering, always inside a category.
 */
class Product extends Model
{
    use HasFactory, Publishable;

    protected $fillable = [
        'product_category_id',
        'type',
        'title',
        'slug',
        'summary',
        'body',
        'image_id',
        'is_featured',
        'meta_title',
        'meta_description',
        'og_image_id',
        'sort_order',
        'status',
        'published_at',
        'created_by',
        'updated_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => ProductType::class,
            'is_featured' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ProductCategory::class, 'product_category_id');
    }

    public function image(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'image_id');
    }

    public function ogImage(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'og_image_id');
    }

    public function gallery(): MorphToMany
    {
        return $this->morphToMany(Media::class, 'mediable')
            ->withPivot('sort_order')
            ->orderByPivot('sort_order');
    }

    public function projects(): BelongsToMany
    {
        return $this->belongsToMany(Project::class);
    }

    /**
     * Published product inside a published category.
     */
    public function scopeVisible(Builder $query): Builder
    {
        return $query->published()->whereHas('category', fn (Builder $category) => $category->published());
    }

    public function publicUrl(): string
    {
        return route('offerings.show', [$this->category->slug, $this->slug]);
    }
}
