<?php

namespace Database\Factories;

use App\Enums\ContentStatus;
use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    use PublishableStates;

    public function definition(): array
    {
        $title = Str::title(fake()->unique()->words(3, true));

        return [
            'title' => $title,
            'slug' => Str::slug($title),
            'client_name' => fake()->company(),
            'industry' => fake()->randomElement(['Retail', 'Healthcare', 'Education']),
            'summary' => fake()->sentence(),
            'challenge' => fake()->paragraph(),
            'solution' => fake()->paragraph(),
            'outcome' => fake()->paragraph(),
            'is_featured' => false,
            'sort_order' => fake()->numberBetween(1, 50),
            'status' => ContentStatus::Draft,
        ];
    }

    public function featured(): static
    {
        return $this->state(fn () => ['is_featured' => true]);
    }
}
