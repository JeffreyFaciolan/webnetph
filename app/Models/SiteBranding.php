<?php

namespace App\Models;

use App\Support\PublicUploadUrl;
use Database\Factories\SiteBrandingFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SiteBranding extends Model
{
    /** @use HasFactory<SiteBrandingFactory> */
    use HasFactory;

    protected $fillable = [
        'site_name',
        'tagline',
        'primary_color',
        'logo_path',
        'favicon_path',
        'hero_banner_path',
        'updated_by',
    ];

    protected $attributes = [
        'site_name' => 'Sports Coach Platform',
        'primary_color' => '#059669',
    ];

    protected $appends = [
        'logo_url',
        'favicon_url',
        'hero_banner_url',
    ];

    public static function current(): self
    {
        return self::query()->firstOrCreate([], [
            'site_name' => 'Sports Coach Platform',
            'tagline' => 'Find, manage, and grow local sports coaching services.',
            'primary_color' => '#059669',
        ]);
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function getLogoUrlAttribute(): ?string
    {
        return $this->logo_path ? PublicUploadUrl::make($this->logo_path) : null;
    }

    public function getFaviconUrlAttribute(): ?string
    {
        return $this->favicon_path ? PublicUploadUrl::make($this->favicon_path) : null;
    }

    public function getHeroBannerUrlAttribute(): ?string
    {
        return $this->hero_banner_path ? PublicUploadUrl::make($this->hero_banner_path) : null;
    }
}