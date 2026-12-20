<?php

namespace Database\Factories;

use App\Enums\ContentStatus;
use App\Enums\ProductType;
use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    use PublishableStates;

    public function definition(): array
    {
        $title = Str::title(fake()->unique()->words(3, true));

        return [
            'product_category_id' => ProductCategory::factory()->published(),
            'type' => ProductType::Service,
            'title' => $title,
            'slug' => Str::slug($title),
            'summary' => fake()->sentence(),
            'body' => fake()->paragraphs(2, true),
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
