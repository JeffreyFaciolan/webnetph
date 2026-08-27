<?php

namespace Database\Factories;

use App\Models\CoachProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\CoachAvailability>
 */
class CoachAvailabilityFactory extends Factory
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
            'weekday' => fake()->numberBetween(1, 5),
            'starts_at' => '09:00:00',
            'ends_at' => '17:00:00',
            'slot_interval_minutes' => 60,
            'is_active' => true,
        ];
    }
}