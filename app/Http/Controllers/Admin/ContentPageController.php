<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateContentPageRequest;
use App\Models\ContentPage;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ContentPageController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/pages', [
            'pages' => ContentPage::query()->ordered()->get(),
        ]);
    }

    public function update(UpdateContentPageRequest $request, ContentPage $contentPage): RedirectResponse
    {
        $validated = $request->validated();
        $isPublished = (bool) ($validated['is_published'] ?? false);

        $contentPage->update([
            ...$validated,
            'is_published' => $isPublished,
            'published_at' => $isPublished ? ($contentPage->published_at ?? now()) : null,
            'updated_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Page content has been updated.');
    }
}