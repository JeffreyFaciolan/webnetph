<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreSubscriptionPlanRequest;
use App\Models\SubscriptionPlan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class SubscriptionPlanController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/plans', [
            'plans' => SubscriptionPlan::query()
                ->ordered()
                ->withCount(['subscriptions', 'payments'])
                ->get(),
        ]);
    }

    public function store(StoreSubscriptionPlanRequest $request): RedirectResponse
    {
        SubscriptionPlan::query()->create($this->attributes($request->validated()));

        return back()->with('success', 'Subscription plan has been created.');
    }

    public function update(StoreSubscriptionPlanRequest $request, SubscriptionPlan $subscriptionPlan): RedirectResponse
    {
        $subscriptionPlan->update($this->attributes($request->validated(), $subscriptionPlan));

        return back()->with('success', 'Subscription plan has been updated.');
    }

    public function destroy(SubscriptionPlan $subscriptionPlan): RedirectResponse
    {
        // Payments and subscriptions snapshot plan details, but the foreign key
        // remains, so deactivate rather than orphan historical records.
        if ($subscriptionPlan->subscriptions()->exists() || $subscriptionPlan->payments()->exists()) {
            throw ValidationException::withMessages([
                'plan' => 'This plan has payment or subscription history. Deactivate it instead of deleting.',
            ]);
        }

        $subscriptionPlan->delete();

        return back()->with('success', 'Subscription plan has been deleted.');
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function attributes(array $validated, ?SubscriptionPlan $plan = null): array
    {
        return [
            ...$validated,
            'slug' => filled($validated['slug'] ?? null)
                ? Str::slug($validated['slug'])
                : ($plan?->slug ?? Str::slug($validated['name'])),
            'is_active' => (bool) ($validated['is_active'] ?? false),
            'sort_order' => $validated['sort_order'] ?? 0,
        ];
    }
}
