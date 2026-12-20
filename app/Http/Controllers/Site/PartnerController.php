<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Partner;
use App\Support\Present;
use App\Support\Seo;
use Inertia\Inertia;
use Inertia\Response;

class PartnerController extends Controller
{
    public function __invoke(): Response
    {
        return $this->render();
    }

    /**
     * In preview mode unpublished partners are included, so editors can see
     * a draft in context before publishing it.
     */
    public function render(bool $preview = false): Response
    {
        $partners = ($preview ? Partner::query() : Partner::query()->published())
            ->with('logo')
            ->ordered()
            ->get();

        return Inertia::render('site/partners', [
            'partners' => $partners->map(fn (Partner $partner) => Present::partner($partner))->all(),
            'preview' => $preview,
            'seo' => Seo::make(
                title: 'Partners',
                canonical: route('partners'),
                noindex: $preview,
            ),
        ]);
    }
}
