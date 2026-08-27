<?php

namespace Database\Factories;

use App\Enums\PaymentStatus;
use App\Models\CoachPayment;
use App\Models\CoachProfile;
use App\Models\PlatformPaymentMethod;
use App\Models\SubscriptionPlan;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<CoachPayment>
 */
class CoachPaymentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'coach_profile_id' => CoachProfile::factory(),
            'subscription_plan_id' => SubscriptionPlan::factory(),
            'platform_payment_method_id' => PlatformPaymentMethod::factory(),
            'coach_subscription_id' => null,
            'reviewed_by' => null,
            'status' => PaymentStatus::Pending,
            'amount' => 99,
            'reference_number' => Str::upper(Str::random(10)),
            'payer_name' => fake()->name(),
            'proof_path' => 'payment-proofs/'.Str::random(20).'.jpg',
            'plan_name' => 'Coach Pro',
            'plan_price' => 99,
            'duration_days' => 30,
            'payment_method_name' => 'Bank Transfer',
            'payment_account_name' => 'Sports Coach Platform',
            'payment_account_number' => '0000-1111',
            'notes' => null,
            'admin_notes' => null,
            'submitted_at' => now(),
            'reviewed_at' => null,
            'approved_at' => null,
            'rejected_at' => null,
        ];
    }
}
