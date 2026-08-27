<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateCoachPaymentRequest;
use App\Models\CoachPayment;
use App\Services\SubscriptionService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/payments', [
            'summary' => [
                'total' => CoachPayment::query()->count(),
                'pending' => CoachPayment::query()->where('status', PaymentStatus::Pending)->count(),
                'approved' => CoachPayment::query()->where('status', PaymentStatus::Approved)->count(),
                'rejected' => CoachPayment::query()->where('status', PaymentStatus::Rejected)->count(),
            ],
            'payments' => CoachPayment::query()
                ->with([
                    'coachProfile:id,user_id,slug,display_name,trial_ends_at',
                    'coachProfile.user:id,name,email,status',
                    'coachSubscription:id,coach_profile_id,plan_name,starts_at,ends_at,status',
                    'reviewer:id,name,email',
                ])
                ->latest('submitted_at')
                ->get(),
            'statusOptions' => collect(PaymentStatus::cases())->map(fn (PaymentStatus $status) => [
                'value' => $status->value,
                'label' => $status->label(),
            ])->values(),
        ]);
    }

    public function update(UpdateCoachPaymentRequest $request, CoachPayment $coachPayment, SubscriptionService $subscriptions): RedirectResponse
    {
        $validated = $request->validated();

        $subscriptions->moderatePayment(
            payment: $coachPayment,
            status: PaymentStatus::from($validated['status']),
            admin: $request->user(),
            notes: $validated['admin_notes'] ?? null,
        );

        return to_route('admin.payments.index')->with('success', 'Payment review saved.');
    }
}
