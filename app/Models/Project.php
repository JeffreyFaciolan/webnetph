<?php

namespace App\Models;

use App\Models\Concerns\Publishable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphToMany;

/**
 * A portfolio case study.
 */
class Project extends Model
{
    use HasFactory, Publishable;

    protected $fillable = [
        'title',
        'slug',
        'client_name',
        'industry',
        'completed_on',
        'project_url',
        'summary',
        'challenge',
        'solution',
        'outcome',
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
            'completed_on' => 'date',
            'is_featured' => 'boolean',
        ];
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

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class);
    }

    public function publicUrl(): string
    {
        return route('portfolio.show', $this->slug);
    }
}
