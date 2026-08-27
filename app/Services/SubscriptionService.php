<?php

namespace App\Services;

use App\Enums\PaymentStatus;
use App\Enums\SubscriptionStatus;
use App\Models\CoachPayment;
use App\Models\CoachProfile;
use App\Models\CoachSubscription;
use App\Models\PlatformPaymentMethod;
use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Notifications\PaymentProofSubmitted;
use App\Notifications\PaymentReviewed;
use App\Support\PlatformSettings;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class SubscriptionService
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function submitPayment(CoachProfile $profile, array $data, UploadedFile $proof): CoachPayment
    {
        if ($profile->payments()->pending()->exists()) {
            throw ValidationException::withMessages([
                'payment' => 'You already have a pending payment proof awaiting review.',
            ]);
        }

        $plan = SubscriptionPlan::query()->active()->findOrFail($data['subscription_plan_id']);
        $method = PlatformPaymentMethod::query()->active()->findOrFail($data['platform_payment_method_id']);
        $proofPath = $proof->store('payment-proofs', 'local');

        try {
            $payment = DB::transaction(fn (): CoachPayment => $profile->payments()->create([
                'subscription_plan_id' => $plan->id,
                'platform_payment_method_id' => $method->id,
                'status' => PaymentStatus::Pending,
                'amount' => $data['amount'],
                'reference_number' => $data['reference_number'] ?? null,
                'payer_name' => $data['payer_name'] ?? null,
                'proof_path' => $proofPath,
                'plan_name' => $plan->name,
                'plan_price' => $plan->price,
                'duration_days' => $plan->duration_days,
                'payment_method_name' => $method->name,
                'payment_account_name' => $method->account_name,
                'payment_account_number' => $method->account_number,
                'notes' => $data['notes'] ?? null,
                'submitted_at' => now(),
            ]));
        } catch (\Throwable $throwable) {
            Storage::disk('local')->delete($proofPath);

            throw $throwable;
        }

        $this->notifyAdmins(new PaymentProofSubmitted($payment));

        return $payment;
    }

    private function notifyAdmins(PaymentProofSubmitted $notification): void
    {
        $adminEmail = app(PlatformSettings::class)->adminEmail();

        if (blank($adminEmail)) {
            return;
        }

        Notification::route('mail', $adminEmail)->notify($notification);
    }

    public function moderatePayment(CoachPayment $payment, PaymentStatus $status, User $admin, ?string $notes = null): CoachPayment
    {
        if ($payment->status !== PaymentStatus::Pending) {
            throw ValidationException::withMessages([
                'status' => 'Only pending payments can be reviewed.',
            ]);
        }

        if ($status === PaymentStatus::Approved) {
            return $this->approvePayment($payment, $admin, $notes);
        }

        $payment->forceFill([
            'status' => PaymentStatus::Rejected,
            'reviewed_by' => $admin->id,
            'admin_notes' => $notes,
            'reviewed_at' => now(),
            'rejected_at' => now(),
            'approved_at' => null,
        ])->save();

        $payment = $payment->refresh();

        $this->notifyCoach($payment);

        return $payment;
    }

    private function notifyCoach(CoachPayment $payment): void
    {
        $payment->loadMissing('coachProfile.user');

        $payment->coachProfile?->user?->notify(new PaymentReviewed($payment));
    }

    private function approvePayment(CoachPayment $payment, User $admin, ?string $notes = null): CoachPayment
    {
        $payment = DB::transaction(function () use ($payment, $admin, $notes): CoachPayment {
            $payment = CoachPayment::query()
                ->whereKey($payment->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($payment->status !== PaymentStatus::Pending) {
                throw ValidationException::withMessages([
                    'status' => 'Only pending payments can be reviewed.',
                ]);
            }

            $profile = $payment->coachProfile()->lockForUpdate()->firstOrFail();
            $currentSubscription = $profile->subscriptions()
                ->active()
                ->orderByDesc('ends_at')
                ->lockForUpdate()
                ->first();

            $startsAt = $currentSubscription?->ends_at?->isFuture() ? $currentSubscription->ends_at : now();
            $endsAt = $startsAt->copy()->addDays($payment->duration_days);

            $subscription = CoachSubscription::query()->create([
                'coach_profile_id' => $profile->id,
                'subscription_plan_id' => $payment->subscription_plan_id,
                'activated_by' => $admin->id,
                'status' => SubscriptionStatus::Active,
                'plan_name' => $payment->plan_name,
                'plan_price' => $payment->plan_price,
                'duration_days' => $payment->duration_days,
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'notes' => $notes,
            ]);

            $payment->forceFill([
                'coach_subscription_id' => $subscription->id,
                'status' => PaymentStatus::Approved,
                'reviewed_by' => $admin->id,
                'admin_notes' => $notes,
                'reviewed_at' => now(),
                'approved_at' => now(),
                'rejected_at' => null,
            ])->save();

            return $payment->refresh();
        });

        $this->notifyCoach($payment);

        return $payment;
    }
}
