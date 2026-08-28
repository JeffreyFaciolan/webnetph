<?php

namespace Database\Factories;

use App\Models\CoachContact;
use App\Models\CoachProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CoachContact>
 */
class CoachContactFactory extends Factory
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
            'type' => CoachContact::TYPE_PHONE,
            'label' => null,
            'value' => fake()->phoneNumber(),
            'sort_order' => 0,
            'is_visible' => true,
        ];
    }
}
