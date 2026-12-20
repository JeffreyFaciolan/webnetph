<?php

namespace App\Support;

use App\Models\Media;
use App\Models\SiteSetting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * Typed access to the site_settings key/value store, cached forever and
 * flushed on every write. Registered as a singleton.
 */
class SiteSettings
{
    private const CACHE_KEY = 'site_settings.v1';

    public const SOCIAL_PLATFORMS = ['facebook', 'instagram', 'linkedin', 'x', 'youtube', 'tiktok', 'github', 'other'];

    /**
     * @var array<string, mixed>|null
     */
    private ?array $resolved = null;

    /**
     * @return array<string, mixed>
     */
    public function defaults(): array
    {
        return [
            'company_name' => config('app.name'),
            'tagline' => null,
            'primary_color' => '#1d4ed8',
            'logo_id' => null,
            'logo_dark_id' => null,
            'favicon_id' => null,
            'default_og_image_id' => null,
            'default_meta_description' => null,
            'contact_email' => null,
            'contact_phone' => null,
            'address' => null,
            'map_url' => null,
            'business_hours' => null,
            'social_links' => [],
            'navigation' => [
                ['label' => 'Home', 'url' => '/'],
                ['label' => 'About Us', 'url' => '/about'],
                ['label' => 'Products & Services', 'url' => '/products-and-services'],
                ['label' => 'Portfolio', 'url' => '/portfolio'],
                ['label' => 'Partners', 'url' => '/partners'],
                ['label' => 'Contact', 'url' => '/contact'],
            ],
            'footer_text' => null,
            'footer_links' => [
                ['label' => 'Privacy Policy', 'url' => '/privacy-policy'],
                ['label' => 'Terms of Use', 'url' => '/terms'],
            ],
            'inquiry_recipient_email' => config('mail.admin_address'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function all(): array
    {
        if ($this->resolved !== null) {
            return $this->resolved;
        }

        $stored = Cache::rememberForever(self::CACHE_KEY, fn (): array => SiteSetting::query()->pluck('value', 'key')->all());

        $resolved = $this->defaults();

        foreach ($stored as $key => $value) {
            if (array_key_exists($key, $resolved) && $value !== null && $value !== '') {
                $resolved[$key] = $value;
            }
        }

        return $this->resolved = $resolved;
    }

    public function get(string $key, mixed $default = null): mixed
    {
        return $this->all()[$key] ?? $default;
    }

    public function companyName(): string
    {
        return (string) ($this->get('company_name') ?: config('app.name'));
    }

    /**
     * @param  array<string, mixed>  $values
     */
    public function put(array $values, ?int $updatedBy = null): void
    {
        $known = $this->defaults();

        foreach ($values as $key => $value) {
            if (! array_key_exists($key, $known)) {
                continue;
            }

            SiteSetting::query()->updateOrCreate(['key' => $key], ['value' => $value, 'updated_by' => $updatedBy]);
        }

        $this->flush();
    }

    public function flush(): void
    {
        Cache::forget(self::CACHE_KEY);
        $this->resolved = null;
    }

    public function media(string $key): ?Media
    {
        $id = $this->get($key);

        return $id ? Media::query()->find($id) : null;
    }

    /**
     * Turns a stored navigation URL ("/about", "https://...") into an href.
     * Relative paths go through url() so the site also works from a
     * subdirectory such as http://localhost/webnetph.
     */
    public static function href(?string $url): string
    {
        $url = trim((string) $url);

        if ($url === '' || $url === '/') {
            return url('/');
        }

        if (Str::startsWith($url, ['http://', 'https://', 'mailto:', 'tel:', '#'])) {
            return $url;
        }

        return url('/'.ltrim($url, '/'));
    }

    /**
     * The public subset shared with every Inertia page.
     *
     * @return array<string, mixed>
     */
    public function forFrontend(): array
    {
        $settings = $this->all();
        $mediaIds = array_filter([$settings['logo_id'], $settings['logo_dark_id'], $settings['favicon_id']]);
        $media = $mediaIds ? Media::query()->whereKey($mediaIds)->get()->keyBy('id') : collect();
        $companyName = $this->companyName();

        $links = fn (array $items): array => collect($items)
            ->filter(fn ($item): bool => is_array($item) && filled($item['label'] ?? null) && filled($item['url'] ?? null))
            ->map(fn (array $item): array => [
                'label' => (string) $item['label'],
                'href' => self::href($item['url']),
                'external' => Str::startsWith((string) $item['url'], ['http://', 'https://']),
            ])
            ->values()
            ->all();

        return [
            'company_name' => $companyName,
            'tagline' => $settings['tagline'],
            'primary_color' => $settings['primary_color'],
            'logo' => $media->get($settings['logo_id'])?->toImage($companyName),
            'logo_dark' => $media->get($settings['logo_dark_id'])?->toImage($companyName),
            'favicon_url' => $media->get($settings['favicon_id'])?->url,
            'contact' => [
                'email' => $settings['contact_email'],
                'phone' => $settings['contact_phone'],
                'address' => $settings['address'],
                'map_url' => $settings['map_url'],
                'business_hours' => $settings['business_hours'],
            ],
            'social_links' => collect($settings['social_links'])
                ->filter(fn ($item): bool => is_array($item) && filled($item['url'] ?? null))
                ->map(fn (array $item): array => ['platform' => (string) ($item['platform'] ?? 'other'), 'url' => (string) $item['url']])
                ->values()
                ->all(),
            'navigation' => $links($settings['navigation']),
            'footer_text' => $settings['footer_text'],
            'footer_links' => $links($settings['footer_links']),
        ];
    }
}
