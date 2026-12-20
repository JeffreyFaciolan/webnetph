@php
    // Server-rendered SEO tags for crawlers and link previews. Each tag carries
    // an inertia="key" attribute so the <Seo> component replaces it on client
    // navigation instead of duplicating it.
    $seo = $page['props']['seo'] ?? null;
    $site = $page['props']['site'] ?? [];
    $site = $site instanceof \Closure ? $site() : $site;
    $primaryColor = is_array($site) && preg_match('/^#[0-9A-Fa-f]{6}$/', $site['primary_color'] ?? '') ? $site['primary_color'] : null;
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        {{-- Apply the saved light/dark choice before the first paint so the page doesn't flash. Light is the default. --}}
        <script>
            (function () {
                var appearance = null;
                try { appearance = localStorage.getItem('appearance'); } catch (e) {}
                var dark = appearance === 'dark' || (appearance === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
                document.documentElement.classList.toggle('dark', dark);
                document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
            })();
        </script>

        @if ($seo)
            <title inertia>{{ $seo['title'] }}</title>
            @if (! empty($seo['description']))
                <meta inertia="description" name="description" content="{{ $seo['description'] }}">
            @endif
            <link inertia="canonical" rel="canonical" href="{{ $seo['canonical'] }}">
            @if (! empty($seo['noindex']))
                <meta inertia="robots" name="robots" content="noindex, nofollow">
            @endif
            <meta inertia="og:site_name" property="og:site_name" content="{{ $seo['site_name'] }}">
            <meta inertia="og:type" property="og:type" content="{{ $seo['type'] }}">
            <meta inertia="og:title" property="og:title" content="{{ $seo['title'] }}">
            @if (! empty($seo['description']))
                <meta inertia="og:description" property="og:description" content="{{ $seo['description'] }}">
            @endif
            <meta inertia="og:url" property="og:url" content="{{ $seo['canonical'] }}">
            @if (! empty($seo['image']))
                <meta inertia="og:image" property="og:image" content="{{ $seo['image'] }}">
                @if (! empty($seo['image_alt']))
                    <meta inertia="og:image:alt" property="og:image:alt" content="{{ $seo['image_alt'] }}">
                @endif
            @endif
            <meta inertia="twitter:card" name="twitter:card" content="{{ empty($seo['image']) ? 'summary' : 'summary_large_image' }}">
            @foreach ($seo['json_ld'] ?? [] as $index => $schema)
                <script inertia="json-ld-{{ $index }}" type="application/ld+json">{!! json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) !!}</script>
            @endforeach
        @else
            <title inertia>{{ $site['company_name'] ?? config('app.name') }}</title>
            <meta name="robots" content="noindex, nofollow">
        @endif

        @if (! empty($site['favicon_url']))
            <link rel="icon" href="{{ $site['favicon_url'] }}">
        @else
            <link rel="icon" href="{{ asset('favicon.ico') }}">
        @endif

        @if ($primaryColor)
            <meta name="theme-color" content="{{ $primaryColor }}">
            <style>:root { --brand: {{ $primaryColor }}; }</style>
        @endif

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
