<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Site\AboutController;
use App\Http\Controllers\Site\ContactController;
use App\Http\Controllers\Site\HomeController;
use App\Http\Controllers\Site\OfferingController;
use App\Http\Controllers\Site\PageController;
use App\Http\Controllers\Site\PartnerController;
use App\Http\Controllers\Site\PortfolioController;
use App\Models\Page;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Response;

/**
 * Renders any content item with the public page component, whatever its
 * status. Only signed-in staff reach this route; the output is marked
 * noindex and shows a "Preview" banner.
 */
class PreviewController extends Controller
{
    public function __invoke(Request $request, string $type, string $id): Response
    {
        $model = ContentActionController::TYPES[$type]::query()->findOrFail((int) $id);
        Gate::authorize('view', $model);

        return match ($type) {
            'pages' => match ($model->template) {
                Page::TEMPLATE_HOME => app(HomeController::class)->render($model, preview: true),
                Page::TEMPLATE_ABOUT => app(AboutController::class)->render($model, preview: true),
                Page::TEMPLATE_CONTACT => app(ContactController::class)->render($model, preview: true, request: $request),
                default => app(PageController::class)->render($model, preview: true),
            },
            'categories' => app(OfferingController::class)->renderCategory($model, preview: true),
            'products' => app(OfferingController::class)->renderProduct($model, preview: true),
            'projects' => app(PortfolioController::class)->renderProject($model, preview: true),
            'partners' => app(PartnerController::class)->render(preview: true),
            'team' => $this->teamPreview(),
        };
    }

    /**
     * Team members appear on the About page.
     */
    private function teamPreview(): Response
    {
        $about = Page::findByKey(Page::KEY_ABOUT) ?? abort(404, 'The About page does not exist.');

        return app(AboutController::class)->render($about, preview: true);
    }
}
