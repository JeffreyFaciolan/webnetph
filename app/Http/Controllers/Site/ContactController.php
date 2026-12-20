<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\Product;
use App\Support\PageTemplates;
use App\Support\Seo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function __invoke(Request $request): Response
    {
        return $this->render(Page::findByKey(Page::KEY_CONTACT), request: $request);
    }

    /**
     * Contact details always come from Site Settings, so this page renders
     * even when its CMS copy is unpublished.
     */
    public function render(?Page $page, bool $preview = false, ?Request $request = null): Response
    {
        $usable = $page && ($preview || $page->isLive());

        $product = null;
        $productSlug = $request?->query('product');

        if (is_string($productSlug) && $productSlug !== '') {
            $product = Product::query()->visible()->where('slug', $productSlug)->first(['id', 'title']);
        }

        return Inertia::render('site/contact', [
            'page' => ['title' => $usable ? $page->title : 'Contact'],
            'sections' => $usable ? PageTemplates::present($page) : [],
            'product' => $product ? ['id' => $product->id, 'title' => $product->title] : null,
            // Encrypted load time: the time trap rejects instant bot submissions.
            'formToken' => Crypt::encryptString((string) now()->timestamp),
            'preview' => $preview,
            'seo' => Seo::make(
                title: ($usable ? $page->meta_title : null) ?: 'Contact',
                description: $usable ? ($page->meta_description ?: $page->summary) : null,
                image: $usable ? $page->ogImage : null,
                canonical: route('contact'),
                noindex: $preview,
            ),
        ]);
    }
}
