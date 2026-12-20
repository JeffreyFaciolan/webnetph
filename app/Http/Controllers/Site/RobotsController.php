<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use Illuminate\Http\Response;

class RobotsController extends Controller
{
    public function __invoke(): Response
    {
        $blockAll = ! app()->isProduction() && config('cms.noindex_non_production');

        $lines = $blockAll
            ? ['User-agent: *', 'Disallow: /']
            : [
                'User-agent: *',
                'Disallow: '.$this->path('admin'),
                'Disallow: '.$this->path('login'),
                'Disallow: '.$this->path('settings'),
                '',
                'Sitemap: '.route('sitemap'),
            ];

        return response(implode("\n", $lines)."\n", 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }

    private function path(string $path): string
    {
        return rtrim((string) parse_url(url($path), PHP_URL_PATH), '/').'/';
    }
}
