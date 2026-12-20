<?php

namespace App\Models;

use App\Models\Concerns\Publishable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A CMS page. Home, About and Contact use predefined, editable sections
 * (see App\Support\PageTemplates); legal pages use a Markdown body.
 */
class Page extends Model
{
    use HasFactory, Publishable;

    public const KEY_HOME = 'home';

    public const KEY_ABOUT = 'about';

    public const KEY_CONTACT = 'contact';

    public const KEY_PRIVACY = 'privacy-policy';

    public const KEY_TERMS = 'terms';

    public const TEMPLATE_HOME = 'home';

    public const TEMPLATE_ABOUT = 'about';

    public const TEMPLATE_CONTACT = 'contact';

    public const TEMPLATE_LEGAL = 'legal';

    protected $fillable = [
        'key',
        'template',
        'title',
        'slug',
        'summary',
        'sections',
        'body',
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
            'sections' => 'array',
        ];
    }

    public static function findByKey(string $key): ?self
    {
        return self::query()->where('key', $key)->first();
    }

    public function ogImage(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'og_image_id');
    }

    /**
     * System pages are tied to a fixed route and cannot be deleted.
     */
    public function isSystem(): bool
    {
        return $this->key !== null;
    }

    public function publicUrl(): string
    {
        return match ($this->key) {
            self::KEY_HOME => route('home'),
            self::KEY_ABOUT => route('about'),
            self::KEY_CONTACT => route('contact'),
            default => route('pages.show', $this->slug),
        };
    }

    /**
     * @return array<string, mixed>
     */
    public function section(string $name): array
    {
        return (array) ($this->sections[$name] ?? []);
    }
}
