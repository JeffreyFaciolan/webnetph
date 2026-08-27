<?php

namespace Database\Factories;

use App\Enums\SubscriptionStatus;
use App\Models\CoachProfile;
use App\Models\CoachSubscription;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CoachSubscription>
 */
class CoachSubscriptionFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $startsAt = now()->subDay();

        return [
            'coach_profile_id' => CoachProfile::factory(),
            'subscription_plan_id' => SubscriptionPlan::factory(),
            'activated_by' => User::factory()->admin(),
            'status' => SubscriptionStatus::Active,
            'plan_name' => 'Coach Pro',
            'plan_price' => 99,
            'duration_days' => 30,
            'starts_at' => $startsAt,
            'ends_at' => $startsAt->copy()->addDays(30),
            'cancelled_at' => null,
            'notes' => null,
        ];
    }
}
