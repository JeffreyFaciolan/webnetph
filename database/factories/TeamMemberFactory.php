<?php

namespace Database\Factories;

use App\Enums\ContentStatus;
use App\Models\TeamMember;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TeamMember>
 */
class TeamMemberFactory extends Factory
{
    use PublishableStates;

    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'position' => fake()->jobTitle(),
            'bio' => fake()->sentence(),
            'sort_order' => fake()->numberBetween(1, 50),
            'status' => ContentStatus::Draft,
        ];
    }
}
