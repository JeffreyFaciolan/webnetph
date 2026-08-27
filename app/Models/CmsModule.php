<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class CmsModule extends Model
{
    /** @use HasFactory<\Database\Factories\CmsModuleFactory> */
    use HasFactory;

    public const SLUG_OJT_PROGRAMS = 'ojt-programs';

    public const SLUG_INQUIRIES = 'inquiries';

    public const SLUG_CONTENT_PAGES = 'content-pages';

    public const SLUG_BRANDING = 'branding';

    public const SLUG_USERS = 'users';

    protected $fillable = [
        'name',
        'slug',
        'description',
        'sort_order',
        'is_active',
    ];

    protected $attributes = [
        'sort_order' => 0,
        'is_active' => true,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_module_access')
            ->withPivot('granted_by')
            ->withTimestamps();
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('name');
    }
}