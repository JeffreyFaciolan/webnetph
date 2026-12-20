<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Renders editor-supplied Markdown. Raw HTML is stripped and unsafe links
 * (javascript:, data:) are dropped, so the output is safe to inject.
 */
class Markdown
{
    public static function toHtml(?string $markdown): ?string
    {
        if ($markdown === null || trim($markdown) === '') {
            return null;
        }

        return Str::markdown($markdown, [
            'html_input' => 'strip',
            'allow_unsafe_links' => false,
            'max_nesting_level' => 20,
        ]);
    }

    public static function toPlainText(?string $markdown, int $limit = 160): ?string
    {
        $html = self::toHtml($markdown);

        if ($html === null) {
            return null;
        }

        $text = trim(preg_replace('/\s+/', ' ', strip_tags($html)) ?? '');

        return $text === '' ? null : Str::limit($text, $limit);
    }
}
