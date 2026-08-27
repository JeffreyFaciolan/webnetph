<?php

namespace App\Http\Controllers\Coach;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Coach\UpdateBookingStatusRequest;
use App\Models\Booking;
use App\Services\BookingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function index(Request $request): Response
    {
        $profile = $request->user()->coachProfile()->firstOrFail();

        $filters = [
            'status' => $request->string('status')->toString(),
        ];

        $bookings = Booking::query()
            ->whereBelongsTo($profile, 'coachProfile')
            ->with(['coachService:id,name,duration_minutes,price'])
            ->when($filters['status'] !== '', fn ($query) => $query->where('status', $filters['status']))
            ->orderByDesc('starts_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('coach/bookings/index', [
            'bookings' => $bookings,
            'filters' => $filters,
            'statusOptions' => collect(BookingStatus::cases())->map(fn (BookingStatus $status) => [
                'value' => $status->value,
                'label' => $status->label(),
            ])->values(),
            'actionStatuses' => BookingStatus::coachActionValues(),
        ]);
    }

    public function updateStatus(UpdateBookingStatusRequest $request, Booking $booking, BookingService $bookings): RedirectResponse
    {
        $profile = $request->user()->coachProfile()->firstOrFail();

        abort_unless((int) $booking->coach_profile_id === (int) $profile->id, 403);

        $validated = $request->validated();

        $bookings->transition(
            booking: $booking,
            status: BookingStatus::from($validated['status']),
            actor: $request->user(),
            notes: $validated['notes'] ?? null,
        );

        return to_route('coach.bookings.index')->with('success', 'Booking updated.');
    }
}