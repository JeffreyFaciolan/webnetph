<?php

namespace Database\Factories;

use App\Enums\ContentStatus;
use App\Models\Partner;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Partner>
 */
class PartnerFactory extends Factory
{
    use PublishableStates;

    public function definition(): array
    {
        return [
            'name' => fake()->unique()->company(),
            'partner_type' => 'Technology partner',
            'description' => fake()->sentence(),
            'website_url' => fake()->url(),
            'is_featured' => false,
            'sort_order' => fake()->numberBetween(1, 50),
            'status' => ContentStatus::Draft,
        ];
    }
}
