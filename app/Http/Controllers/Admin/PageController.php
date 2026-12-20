<?php

namespace App\Http\Controllers\Admin;

use App\Models\Media;
use App\Models\Page;
use App\Support\PageTemplates;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

/**
 * Home, About and Contact are edited through predefined sections; legal and
 * custom pages use a Markdown body. New pages are always "legal" pages.
 *
 * @extends ContentResourceController<Page>
 */
class PageController extends ContentResourceController
{
    protected function modelClass(): string
    {
        return Page::class;
    }

    protected function routeName(): string
    {
        return 'pages';
    }

    protected function typeKey(): string
    {
        return 'pages';
    }

    protected function label(): string
    {
        return 'Page';
    }

    protected function sortable(): bool
    {
        return false;
    }

    protected function listQuery(): Builder
    {
        return Page::query()->orderByRaw('CASE WHEN `key` IS NULL THEN 1 ELSE 0 END')->orderBy('id');
    }

    private function templateFor(?Model $model): string
    {
        return $model?->template ?? Page::TEMPLATE_LEGAL;
    }

    protected function rules(?Model $model): array
    {
        $template = $this->templateFor($model);
        $slugEditable = ! $model?->isSystem();

        return [
            'title' => ['required', 'string', 'max:200'],
            'slug' => $slugEditable
                ? ['nullable', 'string', 'max:190', 'alpha_dash:ascii', Rule::notIn($this->reservedSlugs())]
                : ['nullable'],
            'summary' => ['nullable', 'string', 'max:500'],
            'body' => ['nullable', 'string', 'max:100000'],
            'meta_title' => ['nullable', 'string', 'max:120'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'og_image_id' => ['nullable', 'integer', Rule::exists(Media::class, 'id')],
            ...PageTemplates::rules($template),
        ];
    }

    /**
     * Slugs that would collide with fixed routes.
     *
     * @return list<string>
     */
    private function reservedSlugs(): array
    {
        return ['admin', 'about', 'contact', 'portfolio', 'partners', 'products-and-services', 'login', 'logout', 'settings',
            'media', 'sitemap', 'robots', 'forgot-password', 'reset-password', 'confirm-password', 'up', 'build', 'storage'];
    }

    protected function fill(Model $model, array $data): void
    {
        $template = $this->templateFor($model->exists ? $model : null);

        $model->fill([
            ...collect($data)->only(['title', 'summary', 'meta_title', 'meta_description', 'og_image_id'])->all(),
            'template' => $template,
        ]);

        if (! $model->isSystem()) {
            $model->slug = $this->uniqueSlug(Page::class, $data['slug'] ?? null, $data['title'], $model->getKey());
        }

        if (PageTemplates::usesSections($template)) {
            $model->sections = PageTemplates::sanitize($template, $data['sections'] ?? []);
        } else {
            $model->body = $data['body'] ?? null;
        }
    }

    protected function listRow(Model $model): array
    {
        return [
            ...$this->listItem($model, $model->title, $model->publicUrl()),
            'meta' => match ($model->template) {
                Page::TEMPLATE_HOME => 'Home page · sections',
                Page::TEMPLATE_ABOUT => 'About page · sections',
                Page::TEMPLATE_CONTACT => 'Contact page · sections',
                default => '/'.$model->slug,
            },
        ];
    }

    protected function formValues(?Model $model): array
    {
        $model?->loadMissing(['ogImage', 'updater']);
        $template = $this->templateFor($model);

        $sections = PageTemplates::sanitize($template, $model?->sections ?? []);
        $imageIds = collect($sections)->flatMap(fn (array $section) => collect($section)->filter(fn ($v, $k) => str_ends_with((string) $k, '_id')))->filter()->unique();
        $images = $imageIds->isEmpty() ? collect() : Media::query()->whereKey($imageIds)->get()->keyBy('id');

        return [
            'template' => $template,
            'is_system' => (bool) $model?->isSystem(),
            'title' => $model?->title ?? '',
            'slug' => $model?->slug ?? '',
            'summary' => $model?->summary ?? '',
            'body' => $model?->body ?? '',
            'sections' => $sections,
            // Thumbnails for image fields inside sections, keyed by media id.
            'section_media' => $images->map(fn (Media $media) => $this->mediaValue($media))->all(),
            'meta_title' => $model?->meta_title ?? '',
            'meta_description' => $model?->meta_description ?? '',
            'og_image' => $this->mediaValue($model?->ogImage),
        ];
    }

    protected function formOptions(?Model $model): array
    {
        return [
            'schema' => PageTemplates::schema($this->templateFor($model)),
        ];
    }
}
