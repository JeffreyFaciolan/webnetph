<?php

namespace App\Models;

use App\Support\PublicUploadUrl;
use Database\Factories\OjtProgramFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Facades\Storage;

class OjtProgram extends Model
{
    /** @use HasFactory<OjtProgramFactory> */
    use HasFactory;

    public const DELIVERY_ONSITE = 'onsite';

    public const DELIVERY_REMOTE = 'remote';

    public const DELIVERY_HYBRID = 'hybrid';

    protected $fillable = [
        'title',
        'slug',
        'summary',
        'description',
        'duration',
        'delivery_mode',
        'requirements',
        'image_path',
        'is_published',
        'published_at',
        'created_by',
        'updated_by',
    ];

    protected $attributes = [
        'delivery_mode' => self::DELIVERY_ONSITE,
        'is_published' => false,
    ];

    protected $appends = [
        'image_url',
        'primary_image_url',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_published' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function inquiries(): HasMany
    {
        return $this->hasMany(OjtInquiry::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(OjtProgramImage::class)->orderByDesc('is_primary')->orderBy('sort_order')->orderBy('id');
    }

    public function primaryImage(): HasOne
    {
        return $this->hasOne(OjtProgramImage::class)->where('is_primary', true)->oldestOfMany();
    }

    public function getImageUrlAttribute(): ?string
    {
        return $this->primary_image_url;
    }

    public function getPrimaryImageUrlAttribute(): ?string
    {
        if ($this->relationLoaded('images')) {
            $primaryImage = $this->images->firstWhere('is_primary', true) ?? $this->images->first();

            if ($primaryImage) {
                return $primaryImage->image_url;
            }
        }

        if ($this->relationLoaded('primaryImage') && $this->primaryImage) {
            return $this->primaryImage->image_url;
        }

        $primaryImage = $this->primaryImage()->first();

        if ($primaryImage) {
            return $primaryImage->image_url;
        }

        return $this->image_path ? PublicUploadUrl::make($this->image_path) : null;
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true)
            ->whereNotNull('published_at');
    }
}
