<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreOjtProgramRequest;
use App\Http\Requests\Admin\UpdateOjtProgramRequest;
use App\Models\CmsModule;
use App\Models\OjtProgram;
use App\Models\OjtProgramImage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class OjtProgramController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/programs', [
            'programs' => OjtProgram::query()
                ->with(['images'])
                ->withCount('inquiries')
                ->latest()
                ->get(),
            'deliveryModes' => [
                OjtProgram::DELIVERY_ONSITE,
                OjtProgram::DELIVERY_REMOTE,
                OjtProgram::DELIVERY_HYBRID,
            ],
        ]);
    }

    public function store(StoreOjtProgramRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        unset($validated['image'], $validated['images']);

        $validated['created_by'] = $request->user()->id;
        $validated['updated_by'] = $request->user()->id;
        $validated['published_at'] = $this->publishedAt($validated['is_published'] ?? false, null);

        $program = OjtProgram::query()->create($validated);

        $this->storeImages($program, $request);

        return back()->with('success', 'OJT program has been created.');
    }

    public function update(UpdateOjtProgramRequest $request, OjtProgram $ojtProgram): RedirectResponse
    {
        $validated = $request->validated();
        $primaryImageId = $validated['primary_image_id'] ?? null;
        unset($validated['image'], $validated['images'], $validated['primary_image_id']);

        $validated['updated_by'] = $request->user()->id;
        $validated['published_at'] = $this->publishedAt($validated['is_published'] ?? false, $ojtProgram->published_at);

        $ojtProgram->update($validated);
        $this->storeImages($ojtProgram, $request);
        $this->setPrimaryImage($ojtProgram, $primaryImageId ? (int) $primaryImageId : null);

        return back()->with('success', 'OJT program has been updated.');
    }

    public function destroy(Request $request, OjtProgram $ojtProgram): RedirectResponse
    {
        abort_unless($request->user()?->hasModuleAccess(CmsModule::SLUG_OJT_PROGRAMS), 403);

        if ($ojtProgram->image_path) {
            Storage::disk('public')->delete($ojtProgram->image_path);
        }

        $ojtProgram->images()->get()->each(function (OjtProgramImage $image): void {
            Storage::disk('public')->delete($image->path);
        });

        $ojtProgram->delete();

        return back()->with('success', 'OJT program has been deleted.');
    }

    public function destroyImage(Request $request, OjtProgram $ojtProgram, OjtProgramImage $image): RedirectResponse
    {
        abort_unless($request->user()?->hasModuleAccess(CmsModule::SLUG_OJT_PROGRAMS), 403);
        abort_unless($image->ojt_program_id === $ojtProgram->id, 404);

        $wasPrimary = $image->is_primary;

        Storage::disk('public')->delete($image->path);
        $image->delete();

        if ($wasPrimary) {
            $this->setPrimaryImage($ojtProgram->refresh(), null);
        }

        return back()->with('success', 'Program image has been deleted.');
    }

    private function publishedAt(bool $isPublished, mixed $currentPublishedAt): mixed
    {
        if (! $isPublished) {
            return null;
        }

        return $currentPublishedAt ?? now();
    }

    private function storeImages(OjtProgram $program, Request $request): void
    {
        $uploads = collect($request->file('images', []));

        if ($request->hasFile('image')) {
            $uploads->push($request->file('image'));
        }

        if ($uploads->isEmpty()) {
            $this->setPrimaryImage($program, null);

            return;
        }

        $nextSortOrder = (int) $program->images()->max('sort_order') + 1;
        $hasPrimary = $program->images()->where('is_primary', true)->exists();

        $uploads->each(function (UploadedFile $image) use ($program, &$nextSortOrder, &$hasPrimary): void {
            $program->images()->create([
                'path' => $image->store('ojt-programs', 'public'),
                'is_primary' => ! $hasPrimary,
                'sort_order' => $nextSortOrder,
            ]);

            $hasPrimary = true;
            $nextSortOrder++;
        });
    }

    private function setPrimaryImage(OjtProgram $program, ?int $primaryImageId): void
    {
        if ($primaryImageId) {
            $program->images()->update(['is_primary' => false]);
            $program->images()->whereKey($primaryImageId)->update(['is_primary' => true]);

            return;
        }

        if ($program->images()->where('is_primary', true)->exists()) {
            return;
        }

        $firstImage = $program->images()->oldest('sort_order')->oldest('id')->first();

        if ($firstImage) {
            $firstImage->update(['is_primary' => true]);
        }
    }
}
