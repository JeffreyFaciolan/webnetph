<?php

namespace Database\Factories;

use App\Enums\ContentStatus;
use App\Models\Page;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Page>
 */
class PageFactory extends Factory
{
    use PublishableStates;

    public function definition(): array
    {
        $title = Str::title(fake()->unique()->words(2, true));

        return [
            'template' => Page::TEMPLATE_LEGAL,
            'title' => $title,
            'slug' => Str::slug($title),
            'body' => "## Heading\n\n".fake()->paragraph(),
            'status' => ContentStatus::Draft,
        ];
    }

    public function system(string $key, string $template): static
    {
        return $this->state(fn () => ['key' => $key, 'template' => $template, 'slug' => $key, 'title' => Str::title($key)]);
    }
}
