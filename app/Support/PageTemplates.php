<?php

namespace App\Support;

use App\Models\Media;
use App\Models\Page;
use Illuminate\Validation\Rule;

/**
 * Predefined, editable sections for the Home, About and Contact pages.
 *
 * The schema drives three things: validation rules, the admin section editor
 * (sent to the frontend as-is) and the shape of the data public pages receive.
 * Editors fill in fields; they do not build layouts.
 */
class PageTemplates
{
    /**
     * @return array<string, array{label: string, description?: string, fields: array<string, array<string, mixed>>}>
     */
    public static function schema(string $template): array
    {
        $toggle = fn (string $label = 'Show this section'): array => ['type' => 'toggle', 'label' => $label];
        $heading = ['type' => 'text', 'label' => 'Heading', 'max' => 160];
        $intro = ['type' => 'textarea', 'label' => 'Introduction', 'max' => 600];

        return match ($template) {
            Page::TEMPLATE_HOME => [
                'hero' => [
                    'label' => 'Hero',
                    'description' => 'The first thing visitors see.',
                    'fields' => [
                        'heading' => ['type' => 'text', 'label' => 'Headline', 'max' => 160],
                        'subheading' => ['type' => 'textarea', 'label' => 'Supporting text', 'max' => 400],
                        'image_id' => ['type' => 'image', 'label' => 'Background image'],
                        'cta_label' => ['type' => 'text', 'label' => 'Button label', 'max' => 40],
                        'cta_url' => ['type' => 'url', 'label' => 'Button link', 'help' => 'A path such as /contact or a full URL.'],
                    ],
                ],
                'intro' => [
                    'label' => 'Introduction',
                    'fields' => ['enabled' => $toggle(), 'heading' => $heading, 'body' => ['type' => 'markdown', 'label' => 'Text', 'max' => 5000]],
                ],
                'featured_offerings' => [
                    'label' => 'Featured products and services',
                    'description' => 'Lists products and services marked "Featured".',
                    'fields' => ['enabled' => $toggle(), 'heading' => $heading, 'intro' => $intro],
                ],
                'featured_projects' => [
                    'label' => 'Selected projects',
                    'description' => 'Lists portfolio projects marked "Featured".',
                    'fields' => ['enabled' => $toggle(), 'heading' => $heading, 'intro' => $intro],
                ],
                'partners' => [
                    'label' => 'Partners',
                    'description' => 'Shows logos of partners marked "Featured".',
                    'fields' => ['enabled' => $toggle(), 'heading' => $heading, 'intro' => $intro],
                ],
                'contact_cta' => [
                    'label' => 'Contact call to action',
                    'fields' => [
                        'enabled' => $toggle(),
                        'heading' => $heading,
                        'body' => ['type' => 'textarea', 'label' => 'Text', 'max' => 600],
                        'button_label' => ['type' => 'text', 'label' => 'Button label', 'max' => 40],
                    ],
                ],
            ],
            Page::TEMPLATE_ABOUT => [
                'hero' => [
                    'label' => 'Hero',
                    'fields' => [
                        'heading' => ['type' => 'text', 'label' => 'Headline', 'max' => 160],
                        'subheading' => ['type' => 'textarea', 'label' => 'Supporting text', 'max' => 400],
                        'image_id' => ['type' => 'image', 'label' => 'Image'],
                    ],
                ],
                'story' => [
                    'label' => 'Company story',
                    'fields' => [
                        'enabled' => $toggle(),
                        'heading' => $heading,
                        'body' => ['type' => 'markdown', 'label' => 'Story', 'max' => 10000],
                        'image_id' => ['type' => 'image', 'label' => 'Image'],
                    ],
                ],
                'mission' => [
                    'label' => 'Mission',
                    'fields' => ['enabled' => $toggle(), 'heading' => $heading, 'body' => ['type' => 'textarea', 'label' => 'Mission statement', 'max' => 1000]],
                ],
                'vision' => [
                    'label' => 'Vision',
                    'fields' => ['enabled' => $toggle(), 'heading' => $heading, 'body' => ['type' => 'textarea', 'label' => 'Vision statement', 'max' => 1000]],
                ],
                'values' => [
                    'label' => 'Values',
                    'fields' => [
                        'enabled' => $toggle(),
                        'heading' => $heading,
                        'intro' => $intro,
                        'items' => [
                            'type' => 'repeater',
                            'label' => 'Values',
                            'max_items' => 12,
                            'item_label' => 'Value',
                            'fields' => [
                                'title' => ['type' => 'text', 'label' => 'Title', 'max' => 80],
                                'description' => ['type' => 'textarea', 'label' => 'Description', 'max' => 400],
                            ],
                        ],
                    ],
                ],
                'team' => [
                    'label' => 'Team',
                    'description' => 'Lists published team members (managed under Team).',
                    'fields' => ['enabled' => $toggle(), 'heading' => $heading, 'intro' => $intro],
                ],
            ],
            Page::TEMPLATE_CONTACT => [
                'hero' => [
                    'label' => 'Hero',
                    'fields' => [
                        'heading' => ['type' => 'text', 'label' => 'Headline', 'max' => 160],
                        'subheading' => ['type' => 'textarea', 'label' => 'Supporting text', 'max' => 400],
                    ],
                ],
                'details' => [
                    'label' => 'Contact details',
                    'description' => 'Email, phone, address, map link and social links come from Site Settings.',
                    'fields' => ['heading' => $heading, 'intro' => $intro],
                ],
                'form' => [
                    'label' => 'Inquiry form',
                    'fields' => [
                        'heading' => $heading,
                        'intro' => $intro,
                        'success_message' => ['type' => 'text', 'label' => 'Message shown after sending', 'max' => 200],
                    ],
                ],
            ],
            default => [],
        };
    }

    public static function usesSections(string $template): bool
    {
        return self::schema($template) !== [];
    }

    /**
     * @return array<string, mixed>
     */
    public static function rules(string $template): array
    {
        $rules = ['sections' => ['nullable', 'array']];

        foreach (self::schema($template) as $sectionKey => $section) {
            $rules["sections.{$sectionKey}"] = ['nullable', 'array'];

            foreach ($section['fields'] as $fieldKey => $field) {
                $path = "sections.{$sectionKey}.{$fieldKey}";

                if ($field['type'] === 'repeater') {
                    $rules[$path] = ['nullable', 'array', 'max:'.($field['max_items'] ?? 20)];

                    foreach ($field['fields'] as $subKey => $subField) {
                        $rules["{$path}.*.{$subKey}"] = self::fieldRules($subField);
                    }

                    continue;
                }

                $rules[$path] = self::fieldRules($field);
            }
        }

        return $rules;
    }

    /**
     * @param  array<string, mixed>  $field
     * @return list<mixed>
     */
    private static function fieldRules(array $field): array
    {
        return match ($field['type']) {
            'toggle' => ['nullable', 'boolean'],
            'image' => ['nullable', 'integer', Rule::exists('media', 'id')],
            'url' => ['nullable', 'string', 'max:500', 'regex:/^(\/|https?:\/\/|mailto:|tel:|#)/i'],
            default => ['nullable', 'string', 'max:'.($field['max'] ?? 2000)],
        };
    }

    /**
     * Keeps only known keys and normalises types so stored JSON is predictable.
     *
     * @param  array<string, mixed>|null  $input
     * @return array<string, array<string, mixed>>
     */
    public static function sanitize(string $template, ?array $input): array
    {
        $clean = [];

        foreach (self::schema($template) as $sectionKey => $section) {
            $values = (array) ($input[$sectionKey] ?? []);

            foreach ($section['fields'] as $fieldKey => $field) {
                $value = $values[$fieldKey] ?? null;

                if ($field['type'] === 'repeater') {
                    $clean[$sectionKey][$fieldKey] = collect(is_array($value) ? $value : [])
                        ->map(fn ($item): array => collect($field['fields'])
                            ->mapWithKeys(fn (array $subField, string $subKey): array => [$subKey => self::normalise($subField, $item[$subKey] ?? null)])
                            ->all())
                        ->filter(fn (array $item): bool => collect($item)->filter(fn ($v) => filled($v))->isNotEmpty())
                        ->values()
                        ->all();

                    continue;
                }

                $clean[$sectionKey][$fieldKey] = self::normalise($field, $value);
            }
        }

        return $clean;
    }

    /**
     * @param  array<string, mixed>  $field
     */
    private static function normalise(array $field, mixed $value): mixed
    {
        return match ($field['type']) {
            'toggle' => (bool) $value,
            'image' => $value ? (int) $value : null,
            default => is_string($value) && trim($value) !== '' ? trim($value) : null,
        };
    }

    /**
     * Section data for public pages: image ids become image objects and
     * Markdown fields gain a rendered "<field>_html" sibling.
     *
     * @return array<string, array<string, mixed>>
     */
    public static function present(Page $page): array
    {
        $schema = self::schema($page->template);
        $sections = self::sanitize($page->template, $page->sections ?? []);

        $imageIds = collect($schema)
            ->flatMap(fn (array $section, string $sectionKey) => collect($section['fields'])
                ->filter(fn (array $field) => $field['type'] === 'image')
                ->map(fn (array $field, string $fieldKey) => $sections[$sectionKey][$fieldKey] ?? null))
            ->filter()
            ->unique()
            ->values();

        $images = $imageIds->isEmpty() ? collect() : Media::query()->whereKey($imageIds)->get()->keyBy('id');

        foreach ($schema as $sectionKey => $section) {
            foreach ($section['fields'] as $fieldKey => $field) {
                $value = $sections[$sectionKey][$fieldKey] ?? null;

                if ($field['type'] === 'image') {
                    $sections[$sectionKey][str_replace('_id', '', $fieldKey)] = $value ? $images->get($value)?->toImage() : null;
                }

                if ($field['type'] === 'markdown') {
                    $sections[$sectionKey]["{$fieldKey}_html"] = Markdown::toHtml($value);
                }

                if ($field['type'] === 'url' && $value) {
                    $sections[$sectionKey]["{$fieldKey}_href"] = SiteSettings::href($value);
                }
            }
        }

        return $sections;
    }
}
