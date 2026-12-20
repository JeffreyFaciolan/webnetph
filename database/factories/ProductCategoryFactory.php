<?php

namespace Database\Factories;

use App\Enums\ContentStatus;
use App\Models\ProductCategory;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<ProductCategory>
 */
class ProductCategoryFactory extends Factory
{
    use PublishableStates;

    public function definition(): array
    {
        $name = Str::title(fake()->unique()->words(2, true));

        return [
            'name' => $name,
            'slug' => Str::slug($name),
            'summary' => fake()->sentence(),
            'description' => fake()->paragraph(),
            'sort_order' => fake()->numberBetween(1, 50),
            'status' => ContentStatus::Draft,
        ];
    }
}
