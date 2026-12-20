<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\Partner;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Project;
use App\Models\TeamMember;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/**
 * Publish, unpublish (back to draft) and reorder for every content type.
 */
class ContentActionController extends Controller
{
    /**
     * @var array<string, class-string<Model>>
     */
    public const TYPES = [
        'pages' => Page::class,
        'categories' => ProductCategory::class,
        'products' => Product::class,
        'projects' => Project::class,
        'partners' => Partner::class,
        'team' => TeamMember::class,
    ];

    public function publish(Request $request, string $type, string $id): RedirectResponse
    {
        $model = $this->find($type, $id);
        Gate::authorize('publish', $model);

        $validated = $request->validate(['published_at' => ['nullable', 'date']]);
        $at = filled($validated['published_at'] ?? null) ? Carbon::parse($validated['published_at']) : now();

        $model->forceFill(['updated_by' => $request->user()->id]);
        $model->publish($at);

        return back()->with('success', $at->isFuture() ? 'Scheduled for '.$at->format('M j, Y g:i A').'.' : 'Published.');
    }

    public function unpublish(Request $request, string $type, string $id): RedirectResponse
    {
        $model = $this->find($type, $id);
        Gate::authorize('publish', $model);

        $model->forceFill(['updated_by' => $request->user()->id]);
        $model->unpublish();

        return back()->with('success', 'Unpublished. The item is now a draft and hidden from the public site.');
    }

    public function reorder(Request $request, string $type): RedirectResponse
    {
        $class = self::TYPES[$type];
        Gate::authorize('reorder', $class);

        $validated = $request->validate([
            'ids' => ['required', 'array', 'max:1000'],
            'ids.*' => ['integer', 'distinct'],
        ]);

        DB::transaction(function () use ($class, $validated): void {
            foreach (array_values($validated['ids']) as $position => $id) {
                $class::query()->whereKey($id)->update(['sort_order' => $position + 1]);
            }
        });

        return back()->with('success', 'Order saved.');
    }

    private function find(string $type, string $id): Model
    {
        return self::TYPES[$type]::query()->findOrFail((int) $id);
    }
}
