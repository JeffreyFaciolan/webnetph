<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreGuestBookingRequest;
use App\Models\CoachProfile;
use App\Services\BookingService;
use Illuminate\Http\RedirectResponse;

class PublicBookingController extends Controller
{
    public function store(StoreGuestBookingRequest $request, string $slug, BookingService $bookings): RedirectResponse
    {
        $profile = CoachProfile::query()
            ->publiclyVisible()
            ->where('slug', $slug)
            ->firstOrFail();

        $booking = $bookings->createGuestBooking($profile, $request->validated());

        return to_route('bookings.manage.show', $booking->public_token)
            ->with('success', 'Booking request sent. Keep this page handy to manage your booking.');
    }
}