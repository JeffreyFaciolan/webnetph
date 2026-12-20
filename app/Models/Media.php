<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * An uploaded image in the media library.
 *
 * Files live on the "public" disk under media/ and are served through the
 * media.show route, so the site works without a storage symlink (XAMPP or
 * shared hosting).
 */
class Media extends Model
{
    use HasFactory;

    protected $table = 'media';

    protected $fillable = [
        'disk',
        'path',
        'original_name',
        'mime_type',
        'size',
        'width',
        'height',
        'variants',
        'alt_text',
        'caption',
        'uploaded_by',
    ];

    protected $appends = ['url'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'size' => 'integer',
            'width' => 'integer',
            'height' => 'integer',
            'variants' => 'array',
        ];
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function getUrlAttribute(): string
    {
        return self::urlFor($this->path);
    }

    public static function urlFor(string $path): string
    {
        // Stored as "media/2026/12/x.jpg", served at /media/2026/12/x.jpg.
        return route('media.show', ['path' => Str::after($path, 'media/')]);
    }

    /**
     * "url 480w, url 960w, ..." built from generated variants plus the original.
     */
    public function srcset(): ?string
    {
        $variants = collect($this->variants ?? [])
            ->mapWithKeys(fn (string $path, int|string $width): array => [(int) $width => $path])
            ->sortKeys();

        if ($variants->isEmpty()) {
            return null;
        }

        if ($this->width) {
            $variants->put($this->width, $this->path);
        }

        return $variants
            ->map(fn (string $path, int $width): string => self::urlFor($path).' '.$width.'w')
            ->implode(', ');
    }

    /**
     * The shape every public page and the admin pickers use for images.
     *
     * @return array{id: int, url: string, srcset: string|null, alt: string, width: int|null, height: int|null}
     */
    public function toImage(?string $fallbackAlt = null): array
    {
        return [
            'id' => $this->id,
            'url' => $this->url,
            'srcset' => $this->srcset(),
            'alt' => (string) ($this->alt_text ?: $fallbackAlt ?: ''),
            'width' => $this->width,
            'height' => $this->height,
        ];
    }

    /**
     * Every stored file (original + variants).
     *
     * @return list<string>
     */
    public function allPaths(): array
    {
        return array_values(array_unique([$this->path, ...array_values($this->variants ?? [])]));
    }

    public function deleteFiles(): void
    {
        Storage::disk($this->disk)->delete($this->allPaths());
    }
}
