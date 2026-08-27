<?php

namespace Database\Factories;

use App\Models\CoachProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\CoachBlockedDate>
 */
class CoachBlockedDateFactory extends Factory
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
            'blocked_date' => now()->addWeek()->toDateString(),
            'reason' => fake()->optional()->sentence(3),
        ];
    }
}