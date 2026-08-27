<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CmsRole extends Model
{
    /** @use HasFactory<\Database\Factories\CmsRoleFactory> */
    use HasFactory;

    public const SLUG_ADMIN = 'admin';

    public const SLUG_CONTENT_MANAGER = 'content-manager';

    protected $fillable = [
        'name',
        'slug',
        'description',
        'is_system',
    ];

    protected $attributes = [
        'is_system' => false,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_system' => 'boolean',
        ];
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }
}