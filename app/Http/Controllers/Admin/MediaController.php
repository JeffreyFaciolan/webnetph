<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Services\MediaLibrary;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;
use Inertia\Inertia;
use Inertia\Response;

class MediaController extends Controller
{
    public function __construct(private readonly MediaLibrary $library) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Media::class);

        return Inertia::render('admin/media/index', [
            'media' => $this->query($request)->paginate(24)->withQueryString()->through(fn (Media $media) => $this->present($media, $request)),
            'filters' => ['q' => (string) $request->query('q', '')],
            'limits' => $this->limits(),
        ]);
    }

    /**
     * JSON listing for the media picker dialog.
     */
    public function browse(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Media::class);

        return response()->json(
            $this->query($request)->paginate(24)->through(fn (Media $media) => $this->present($media, $request)),
        );
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        Gate::authorize('create', Media::class);

        $validated = $request->validate([
            'file' => [
                'required',
                File::image()
                    ->types(config('cms.media.allowed_extensions'))
                    ->max(config('cms.media.max_upload_size'))
                    ->dimensions(Rule::dimensions()
                        ->maxWidth(config('cms.media.max_dimension'))
                        ->maxHeight(config('cms.media.max_dimension'))),
            ],
            'alt_text' => ['nullable', 'string', 'max:255'],
        ]);

        $media = $this->library->store($validated['file'], $request->user(), $validated['alt_text'] ?? null);

        if ($request->wantsJson()) {
            return response()->json($this->present($media, $request), 201);
        }

        return back()->with('success', 'Image uploaded.');
    }

    public function update(Request $request, Media $media): RedirectResponse
    {
        Gate::authorize('update', $media);

        $media->update($request->validate([
            'alt_text' => ['nullable', 'string', 'max:255'],
            'caption' => ['nullable', 'string', 'max:255'],
        ]));

        return back()->with('success', 'Image details saved.');
    }

    public function destroy(Media $media): RedirectResponse
    {
        Gate::authorize('delete', $media);

        $this->library->delete($media);

        return back()->with('success', 'Image deleted. Any content that used it no longer shows an image there.');
    }

    /**
     * @return Builder<Media>
     */
    private function query(Request $request): Builder
    {
        $term = trim((string) $request->query('q', ''));

        return Media::query()
            ->when($term !== '', function (Builder $query) use ($term): void {
                $like = '%'.addcslashes(mb_substr($term, 0, 100), '%_\\').'%';
                $query->where(fn (Builder $query) => $query->where('original_name', 'like', $like)->orWhere('alt_text', 'like', $like));
            })
            ->latest();
    }

    /**
     * @return array<string, mixed>
     */
    private function present(Media $media, Request $request): array
    {
        $variants = $media->variants ?? [];
        $thumbPath = $variants ? reset($variants) : $media->path;

        return [
            'id' => $media->id,
            'url' => $media->url,
            'thumb_url' => Media::urlFor($thumbPath),
            'name' => $media->original_name,
            'alt' => $media->alt_text,
            'caption' => $media->caption,
            'width' => $media->width,
            'height' => $media->height,
            'size' => $media->size,
            'mime_type' => $media->mime_type,
            'created_at' => $media->created_at?->toIso8601String(),
            'can_delete' => $request->user()->can('delete', $media),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function limits(): array
    {
        return [
            'max_kb' => config('cms.media.max_upload_size'),
            'max_dimension' => config('cms.media.max_dimension'),
            'extensions' => config('cms.media.allowed_extensions'),
        ];
    }
}
