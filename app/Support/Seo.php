<?php

namespace App\Support;

use App\Models\Media;

/**
 * Builds the "seo" Inertia prop. The Blade root view renders these tags on the
 * first (server) response so crawlers and social scrapers see them without
 * running JavaScript; the <Seo> React component keeps them in sync afterwards.
 */
class Seo
{
    /**
     * @param  array<int, array<string, mixed>>  $jsonLd
     * @return array<string, mixed>
     */
    public static function make(
        ?string $title = null,
        ?string $description = null,
        ?Media $image = null,
        ?string $canonical = null,
        string $type = 'website',
        bool $noindex = false,
        array $jsonLd = [],
        bool $isHome = false,
    ): array {
        $settings = app(SiteSettings::class);
        $companyName = $settings->companyName();
        $image ??= $settings->media('default_og_image_id');

        $fullTitle = $isHome || blank($title)
            ? trim($companyName.($settings->get('tagline') ? ' — '.$settings->get('tagline') : ''))
            : "{$title} | {$companyName}";

        return [
            'title' => $fullTitle,
            'description' => self::clean($description ?: $settings->get('default_meta_description') ?: $settings->get('tagline')),
            'canonical' => $canonical ?? url()->current(),
            'image' => $image?->url,
            'image_alt' => $image?->alt_text,
            'type' => $type,
            'site_name' => $companyName,
            'noindex' => $noindex || ! app()->environment('production') && config('cms.noindex_non_production'),
            'json_ld' => $jsonLd,
        ];
    }

    /**
     * Schema.org Organization built only from facts entered in Site Settings.
     *
     * @return array<string, mixed>
     */
    public static function organization(): array
    {
        $settings = app(SiteSettings::class);
        $logo = $settings->media('logo_id');

        return array_filter([
            '@context' => 'https://schema.org',
            '@type' => 'Organization',
            'name' => $settings->companyName(),
            'url' => url('/'),
            'logo' => $logo?->url,
            'description' => $settings->get('default_meta_description') ?: $settings->get('tagline'),
            'email' => $settings->get('contact_email'),
            'telephone' => $settings->get('contact_phone'),
            'address' => $settings->get('address') ? ['@type' => 'PostalAddress', 'streetAddress' => $settings->get('address')] : null,
            'sameAs' => collect($settings->get('social_links', []))->pluck('url')->filter()->values()->all() ?: null,
        ], fn ($value) => $value !== null && $value !== '');
    }

    private static function clean(?string $text): ?string
    {
        if ($text === null) {
            return null;
        }

        $text = trim(preg_replace('/\s+/', ' ', strip_tags($text)) ?? '');

        return $text === '' ? null : mb_strimwidth($text, 0, 300, '…');
    }
}
