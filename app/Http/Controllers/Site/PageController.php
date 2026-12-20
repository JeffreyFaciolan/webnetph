<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Support\Markdown;
use App\Support\Seo;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Legal and other Markdown pages served from /{slug}.
 */
class PageController extends Controller
{
    public function __invoke(Page $page): Response|RedirectResponse
    {
        abort_unless($page->isLive(), 404);

        // Home, About and Contact have their own routes; keep one canonical URL.
        if ($page->template !== Page::TEMPLATE_LEGAL) {
            return redirect()->to($page->publicUrl(), 301);
        }

        return $this->render($page);
    }

    public function render(Page $page, bool $preview = false): Response
    {
        return Inertia::render('site/page', [
            'page' => [
                'title' => $page->title,
                'summary' => $page->summary,
                'body_html' => Markdown::toHtml($page->body),
                'updated_at' => $page->updated_at?->toIso8601String(),
            ],
            'preview' => $preview,
            'seo' => Seo::make(
                title: $page->meta_title ?: $page->title,
                description: $page->meta_description ?: $page->summary ?: Markdown::toPlainText($page->body),
                image: $page->ogImage,
                canonical: route('pages.show', $page->slug),
                noindex: $preview,
            ),
        ]);
    }
}
