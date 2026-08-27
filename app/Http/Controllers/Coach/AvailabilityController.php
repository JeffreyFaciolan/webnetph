<?php

namespace App\Http\Controllers\Coach;

use App\Http\Controllers\Controller;
use App\Http\Requests\Coach\UpdateCoachAvailabilityRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AvailabilityController extends Controller
{
    public function edit(Request $request): Response
    {
        $profile = $request->user()
            ->coachProfile()
            ->with([
                'availability:id,coach_profile_id,weekday,starts_at,ends_at,slot_interval_minutes,is_active',
                'blockedDates:id,coach_profile_id,blocked_date,reason',
            ])
            ->firstOrFail();

        return Inertia::render('coach/availability', [
            'availability' => $profile->availability,
            'blockedDates' => $profile->blockedDates->sortBy('blocked_date')->values(),
        ]);
    }

    public function update(UpdateCoachAvailabilityRequest $request): RedirectResponse
    {
        $profile = $request->user()->coachProfile()->firstOrFail();
        $validated = $request->validated();

        DB::transaction(function () use ($profile, $validated): void {
            $profile->availability()->delete();
            $profile->blockedDates()->delete();

            collect($validated['availability'] ?? [])
                ->filter(fn (array $availability): bool => (bool) ($availability['is_active'] ?? true))
                ->each(fn (array $availability) => $profile->availability()->create([
                    'weekday' => $availability['weekday'],
                    'starts_at' => $availability['starts_at'],
                    'ends_at' => $availability['ends_at'],
                    'slot_interval_minutes' => $availability['slot_interval_minutes'],
                    'is_active' => (bool) ($availability['is_active'] ?? true),
                ]));

            collect($validated['blocked_dates'] ?? [])
                ->filter(fn (array $blockedDate): bool => filled($blockedDate['blocked_date'] ?? null))
                ->unique('blocked_date')
                ->each(fn (array $blockedDate) => $profile->blockedDates()->create([
                    'blocked_date' => $blockedDate['blocked_date'],
                    'reason' => $blockedDate['reason'] ?? null,
                ]));
        });

        return to_route('coach.availability.edit')->with('success', 'Availability updated.');
    }
}