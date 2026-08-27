<?php

namespace App\Http\Controllers\Coach;

use App\Http\Controllers\Controller;
use App\Http\Requests\Coach\StoreCoachPaymentRequest;
use App\Models\PlatformPaymentMethod;
use App\Models\SubscriptionPlan;
use App\Services\SubscriptionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BillingController extends Controller
{
    public function index(Request $request): Response
    {
        $profile = $request->user()
            ->coachProfile()
            ->with([
                'activeSubscription:id,coach_profile_id,plan_name,plan_price,duration_days,starts_at,ends_at,status',
            ])
            ->firstOrFail();

        return Inertia::render('coach/billing', [
            'profile' => [
                'id' => $profile->id,
                'display_name' => $profile->display_name,
                'trial_started_at' => $profile->trial_started_at,
                'trial_ends_at' => $profile->trial_ends_at,
                'is_on_trial' => $profile->isOnTrial(),
                'has_active_access' => $profile->hasActiveAccess(),
                'active_subscription' => $profile->activeSubscription,
            ],
            'plans' => SubscriptionPlan::query()
                ->active()
                ->ordered()
                ->get(['id', 'name', 'slug', 'description', 'price', 'duration_days']),
            'paymentMethods' => PlatformPaymentMethod::query()
                ->active()
                ->ordered()
                ->get(['id', 'name', 'slug', 'account_name', 'account_number', 'instructions']),
            'payments' => $profile->payments()
                ->latest('submitted_at')
                ->paginate(10)
                ->withQueryString(),
        ]);
    }

    public function store(StoreCoachPaymentRequest $request, SubscriptionService $subscriptions): RedirectResponse
    {
        $profile = $request->user()->coachProfile()->firstOrFail();

        $subscriptions->submitPayment(
            profile: $profile,
            data: $request->validated(),
            proof: $request->file('proof'),
        );

        return to_route('coach.billing.index')->with('success', 'Payment proof submitted for admin review.');
    }
}
