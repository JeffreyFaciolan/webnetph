<?php

namespace Database\Factories;

use App\Models\SubscriptionPlan;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<SubscriptionPlan>
 */
class SubscriptionPlanFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->randomElement(['Starter Monthly', 'Coach Pro', 'Academy Annual']);

        return [
            'name' => $name,
            'slug' => Str::slug($name).'-'.Str::lower(Str::random(5)),
            'description' => fake()->sentence(),
            'price' => fake()->randomFloat(2, 25, 250),
            'duration_days' => fake()->randomElement([30, 90, 365]),
            'is_active' => true,
            'sort_order' => 0,
        ];
    }
}
