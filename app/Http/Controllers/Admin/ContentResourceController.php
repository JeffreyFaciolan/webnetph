<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\ManagesContent;
use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * CRUD for publishable content. Subclasses describe their model, validation,
 * list row and form; this class handles authorization (via policies),
 * publishing fields, audit columns and redirects the same way everywhere.
 *
 * @template TModel of Model
 */
abstract class ContentResourceController extends Controller
{
    use ManagesContent;

    /**
     * @return class-string<TModel>
     */
    abstract protected function modelClass(): string;

    /** Route name segment, e.g. "products" for admin.products.index. */
    abstract protected function routeName(): string;

    /** Content type key used by ContentActionController and preview, e.g. "products". */
    abstract protected function typeKey(): string;

    /** Singular label used in flash messages, e.g. "Product". */
    abstract protected function label(): string;

    /**
     * @param  TModel|null  $model
     * @return array<string, mixed>
     */
    abstract protected function rules(?Model $model): array;

    /**
     * Copy validated, non-publishing fields onto the model.
     *
     * @param  TModel  $model
     * @param  array<string, mixed>  $data
     */
    abstract protected function fill(Model $model, array $data): void;

    /**
     * @param  TModel  $model
     * @return array<string, mixed>
     */
    abstract protected function listRow(Model $model): array;

    /**
     * @param  TModel|null  $model
     * @return array<string, mixed>
     */
    abstract protected function formValues(?Model $model): array;

    /**
     * @return Builder<TModel>
     */
    protected function listQuery(): Builder
    {
        return $this->modelClass()::query()->ordered();
    }

    /**
     * Extra props for the form, e.g. select options.
     *
     * @return array<string, mixed>
     */
    protected function formOptions(?Model $model): array
    {
        return [];
    }

    /**
     * Relations to sync after the model is saved (galleries, pivots).
     *
     * @param  TModel  $model
     * @param  array<string, mixed>  $data
     */
    protected function afterSave(Model $model, array $data): void {}

    protected function sortable(): bool
    {
        return true;
    }

    protected function formView(): string
    {
        return 'admin/'.$this->routeName().'/form';
    }

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', $this->modelClass());

        return Inertia::render('admin/content/index', [
            'type' => $this->typeKey(),
            'routeName' => $this->routeName(),
            'label' => $this->label(),
            'sortable' => $this->sortable(),
            'canCreate' => $request->user()->can('create', $this->modelClass()),
            'items' => $this->listQuery()->get()->map(fn (Model $model): array => [
                ...$this->listRow($model),
                'can_delete' => $request->user()->can('delete', $model),
            ])->values(),
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', $this->modelClass());

        return $this->renderForm(null);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', $this->modelClass());

        $data = $request->validate([...$this->rules(null), ...$this->publishingRules()]);
        $model = new ($this->modelClass());

        DB::transaction(function () use ($model, $data, $request): void {
            $this->fill($model, $data);
            $model->forceFill([
                ...$this->publishingAttributes($data, $this->modelClass()),
                'sort_order' => $this->modelClass()::nextSortOrder(),
                'created_by' => $request->user()->id,
                'updated_by' => $request->user()->id,
            ])->save();
            $this->afterSave($model, $data);
        });

        return to_route("admin.{$this->routeName()}.edit", $model)
            ->with('success', "{$this->label()} created.");
    }

    public function edit(Request $request, string $id): Response
    {
        $model = $this->find($id);
        Gate::authorize('update', $model);

        return $this->renderForm($model);
    }

    public function update(Request $request, string $id): RedirectResponse
    {
        $model = $this->find($id);
        Gate::authorize('update', $model);

        $data = $request->validate([...$this->rules($model), ...$this->publishingRules()]);

        DB::transaction(function () use ($model, $data, $request): void {
            $this->fill($model, $data);
            $model->forceFill([
                ...$this->publishingAttributes($data, $model),
                'updated_by' => $request->user()->id,
            ])->save();
            $this->afterSave($model, $data);
        });

        return back()->with('success', "{$this->label()} saved.");
    }

    public function destroy(Request $request, string $id): RedirectResponse
    {
        $model = $this->find($id);
        Gate::authorize('delete', $model);

        $model->delete();

        return to_route("admin.{$this->routeName()}.index")->with('success', "{$this->label()} deleted.");
    }

    /**
     * @return TModel
     */
    protected function find(string $id): Model
    {
        return $this->modelClass()::query()->findOrFail((int) $id);
    }

    protected function renderForm(?Model $model): Response
    {
        $user = request()->user();

        return Inertia::render($this->formView(), [
            'type' => $this->typeKey(),
            'routeName' => $this->routeName(),
            'label' => $this->label(),
            'item' => $model ? ['id' => $model->getKey(), ...$this->formValues($model), ...$this->publishingValues($model)] : null,
            'defaults' => $this->formValues(null),
            'publicUrl' => $model && method_exists($model, 'isLive') && $model->isLive() && method_exists($model, 'publicUrl') ? $this->safePublicUrl($model) : null,
            'can' => [
                'publish' => $model ? $user->can('publish', $model) : true,
                'delete' => $model ? $user->can('delete', $model) : false,
            ],
            ...$this->formOptions($model),
        ]);
    }

    private function safePublicUrl(Model $model): ?string
    {
        try {
            return $model->publicUrl();
        } catch (\Throwable) {
            return null;
        }
    }
}
