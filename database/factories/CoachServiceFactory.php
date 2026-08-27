<?php

namespace Database\Factories;

use App\Models\CoachProfile;
use App\Models\CoachService;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CoachService>
 */
class CoachServiceFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'coach_profile_id' => CoachProfile::factory(),
            'name' => fake()->randomElement(['Private Coaching', 'Group Training', 'Skill Assessment']),
            'description' => fake()->sentence(),
            'duration_minutes' => fake()->randomElement([45, 60, 90]),
            'price' => fake()->randomFloat(2, 25, 150),
            'is_active' => true,
            'sort_order' => 0,
        ];
    }
}