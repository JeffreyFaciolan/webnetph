<?php

namespace Database\Factories;

use App\Enums\CoachProfileStatus;
use App\Models\CoachProfile;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<CoachProfile>
 */
class CoachProfileFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->name();
        $trialStartedAt = now();

        return [
            'user_id' => User::factory()->coach(),
            'slug' => Str::slug($name).'-'.Str::lower(Str::random(6)),
            'display_name' => $name,
            'headline' => fake()->sentence(6),
            'bio' => fake()->paragraph(),
            'location' => fake()->city(),
            'phone' => fake()->phoneNumber(),
            'years_experience' => fake()->numberBetween(1, 20),
            'accepts_online_sessions' => fake()->boolean(),
            'status' => CoachProfileStatus::Draft,
            'trial_started_at' => $trialStartedAt,
            'trial_ends_at' => $trialStartedAt->copy()->addDays(30),
        ];
    }

    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => CoachProfileStatus::Published,
            'published_at' => now(),
        ]);
    }
}