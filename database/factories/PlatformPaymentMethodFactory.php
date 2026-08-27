<?php

namespace Database\Factories;

use App\Models\PlatformPaymentMethod;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<PlatformPaymentMethod>
 */
class PlatformPaymentMethodFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->randomElement(['Bank Transfer', 'GCash', 'PayMaya']);

        return [
            'name' => $name,
            'slug' => Str::slug($name).'-'.Str::lower(Str::random(5)),
            'account_name' => 'Sports Coach Platform',
            'account_number' => fake()->numerify('####-####-####'),
            'instructions' => fake()->sentence(),
            'is_active' => true,
            'sort_order' => 0,
        ];
    }
}
