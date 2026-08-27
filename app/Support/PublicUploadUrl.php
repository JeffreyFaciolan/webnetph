<?php

namespace App\Support;

class PublicUploadUrl
{
    public static function make(string $path): string
    {
        $baseUrl = preg_replace('#/public$#', '', rtrim(request()->getBaseUrl(), '/'));
        $encodedPath = collect(explode('/', ltrim($path, '/')))
            ->map(fn (string $segment) => rawurlencode($segment))
            ->implode('/');

        return "{$baseUrl}/uploaded-assets/{$encodedPath}";
    }
}