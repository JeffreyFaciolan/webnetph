<?php

namespace Database\Factories;

use App\Enums\BookingStatus;
use App\Models\CoachProfile;
use App\Models\CoachService;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Booking>
 */
class BookingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $startsAt = now()->addWeek()->setTime(10, 0);

        return [
            'coach_profile_id' => CoachProfile::factory(),
            'coach_service_id' => CoachService::factory(),
            'public_token' => Str::random(48),
            'guest_name' => fake()->name(),
            'guest_email' => fake()->safeEmail(),
            'guest_phone' => fake()->optional()->phoneNumber(),
            'starts_at' => $startsAt,
            'ends_at' => $startsAt->copy()->addHour(),
            'status' => BookingStatus::Pending,
            'notes' => fake()->optional()->sentence(),
        ];
    }
}