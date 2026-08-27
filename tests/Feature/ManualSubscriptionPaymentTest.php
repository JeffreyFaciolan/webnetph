<?php

use App\Enums\PaymentStatus;
use App\Models\CoachPayment;
use App\Models\CoachProfile;
use App\Models\CoachService;
use App\Models\PlatformPaymentMethod;
use App\Models\Sport;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

function manualPaymentCoachProfile(bool $expiredTrial = true): array
{
    $coach = User::factory()->coach()->create();
    $profile = CoachProfile::factory()
        ->for($coach)
        ->published()
        ->create([
            'slug' => fake()->unique()->slug(),
            'display_name' => 'Billing Coach',
            'trial_started_at' => now()->subDays(45),
            'trial_ends_at' => $expiredTrial ? now()->subDay() : now()->addDays(10),
        ]);

    $sport = Sport::factory()->create();
    $profile->sports()->sync([$sport->id]);
    CoachService::factory()->for($profile)->create(['is_active' => true]);

    $plan = SubscriptionPlan::factory()->create([
        'name' => 'Coach Monthly',
        'slug' => fake()->unique()->slug(),
        'price' => 1000,
        'duration_days' => 30,
        'is_active' => true,
    ]);

    $method = PlatformPaymentMethod::factory()->create([
        'name' => 'Bank Transfer',
        'slug' => fake()->unique()->slug(),
        'is_active' => true,
    ]);

    return [$coach, $profile, $plan, $method];
}

function submitManualPayment($testCase, User $coach, SubscriptionPlan $plan, PlatformPaymentMethod $method, array $overrides = []): void
{
    $payload = [
        'subscription_plan_id' => $plan->id,
        'platform_payment_method_id' => $method->id,
        'amount' => 1000,
        'reference_number' => 'PAY-1000',
        'payer_name' => 'Billing Coach',
        'notes' => 'Paid by transfer.',
        'proof' => UploadedFile::fake()->image('receipt.jpg', 640, 640),
        ...$overrides,
    ];

    $testCase->actingAs($coach)
        ->post(route('coach.billing.payments.store'), $payload)
        ->assertRedirect(route('coach.billing.index', absolute: false))
        ->assertSessionHasNoErrors();
}

it('lets a coach submit a pending payment proof without activating access', function () {
    Storage::fake('local');
    [$coach, $profile, $plan, $method] = manualPaymentCoachProfile();

    submitManualPayment($this, $coach, $plan, $method);

    $payment = CoachPayment::query()->firstOrFail();

    expect($payment->status)->toBe(PaymentStatus::Pending)
        ->and($payment->coach_profile_id)->toBe($profile->id)
        ->and($payment->plan_name)->toBe($plan->name)
        ->and($payment->plan_price)->toBe('1000.00')
        ->and($payment->coach_subscription_id)->toBeNull()
        ->and($profile->fresh()->hasActiveAccess())->toBeFalse();

    Storage::disk('local')->assertExists($payment->proof_path);
});

it('blocks duplicate pending payment proofs for the same coach', function () {
    Storage::fake('local');
    [$coach, $profile, $plan, $method] = manualPaymentCoachProfile();

    submitManualPayment($this, $coach, $plan, $method);

    $this->actingAs($coach)
        ->post(route('coach.billing.payments.store'), [
            'subscription_plan_id' => $plan->id,
            'platform_payment_method_id' => $method->id,
            'amount' => 1000,
            'proof' => UploadedFile::fake()->image('second.jpg', 640, 640),
        ])
        ->assertSessionHasErrors(['payment']);
});

it('lets an admin approve payment and activate a subscription', function () {
    Storage::fake('local');
    [$coach, $profile, $plan, $method] = manualPaymentCoachProfile();
    submitManualPayment($this, $coach, $plan, $method);

    $payment = CoachPayment::query()->firstOrFail();
    $plan->update(['name' => 'Renamed Plan', 'price' => 2000]);
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->put(route('admin.payments.update', $payment), [
            'status' => PaymentStatus::Approved->value,
            'admin_notes' => 'Receipt verified.',
        ])
        ->assertRedirect(route('admin.payments.index', absolute: false))
        ->assertSessionHasNoErrors();

    $payment->refresh();
    $subscription = $payment->coachSubscription()->firstOrFail();

    expect($payment->status)->toBe(PaymentStatus::Approved)
        ->and($payment->reviewed_by)->toBe($admin->id)
        ->and($payment->plan_name)->toBe('Coach Monthly')
        ->and($subscription->plan_name)->toBe('Coach Monthly')
        ->and($subscription->plan_price)->toBe('1000.00')
        ->and($subscription->ends_at->greaterThan(now()->addDays(29)))->toBeTrue()
        ->and($profile->fresh()->hasActiveAccess())->toBeTrue();
});

it('lets an admin reject payment without activating access', function () {
    Storage::fake('local');
    [$coach, $profile, $plan, $method] = manualPaymentCoachProfile();
    submitManualPayment($this, $coach, $plan, $method);

    $payment = CoachPayment::query()->firstOrFail();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->put(route('admin.payments.update', $payment), [
            'status' => PaymentStatus::Rejected->value,
            'admin_notes' => 'Reference number not found.',
        ])
        ->assertRedirect(route('admin.payments.index', absolute: false))
        ->assertSessionHasNoErrors();

    expect($payment->refresh()->status)->toBe(PaymentStatus::Rejected)
        ->and($payment->coach_subscription_id)->toBeNull()
        ->and($profile->fresh()->subscriptions()->count())->toBe(0)
        ->and($profile->hasActiveAccess())->toBeFalse();
});

it('protects payment proof files to admins and the owning coach', function () {
    Storage::fake('local');
    [$coach, $profile, $plan, $method] = manualPaymentCoachProfile();
    $payment = CoachPayment::factory()
        ->for($profile)
        ->for($plan, 'subscriptionPlan')
        ->for($method, 'platformPaymentMethod')
        ->create(['proof_path' => 'payment-proofs/proof.jpg']);

    Storage::disk('local')->put($payment->proof_path, 'proof');

    $this->actingAs($coach)
        ->get(route('payments.proof.show', $payment))
        ->assertOk();

    $this->actingAs(User::factory()->admin()->create())
        ->get(route('payments.proof.show', $payment))
        ->assertOk();

    $this->actingAs(User::factory()->coach()->create())
        ->get(route('payments.proof.show', $payment))
        ->assertForbidden();
});

it('hides expired public coach profiles until a subscription is approved', function () {
    Storage::fake('local');
    [$coach, $profile, $plan, $method] = manualPaymentCoachProfile();

    expect(CoachProfile::query()->publiclyVisible()->whereKey($profile->id)->exists())->toBeFalse();

    submitManualPayment($this, $coach, $plan, $method);

    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->put(route('admin.payments.update', CoachPayment::query()->firstOrFail()), [
        'status' => PaymentStatus::Approved->value,
    ])->assertSessionHasNoErrors();

    expect(CoachProfile::query()->publiclyVisible()->whereKey($profile->id)->exists())->toBeTrue();
});

it('loads the coach billing page with an active subscription', function () {
    [$coach, $profile, $plan, $method] = manualPaymentCoachProfile();

    $profile->subscriptions()->create([
        'subscription_plan_id' => $plan->id,
        'activated_by' => User::factory()->admin()->create()->id,
        'plan_name' => 'Coach Monthly',
        'plan_price' => 1000,
        'duration_days' => 30,
        'starts_at' => now()->subDay(),
        'ends_at' => now()->addDays(29),
    ]);

    $this->withoutVite();

    $this->actingAs($coach)
        ->get(route('coach.billing.index'))
        ->assertOk();
});

it('loads the coach dashboard when the coach has an active subscription', function () {
    [$coach, $profile, $plan] = manualPaymentCoachProfile();

    $profile->subscriptions()->create([
        'subscription_plan_id' => $plan->id,
        'activated_by' => User::factory()->admin()->create()->id,
        'plan_name' => 'Coach Monthly',
        'plan_price' => 1000,
        'duration_days' => 30,
        'starts_at' => now()->subDay(),
        'ends_at' => now()->addDays(29),
    ]);

    $this->withoutVite();

    $this->actingAs($coach)
        ->get(route('dashboard'))
        ->assertOk();
});
