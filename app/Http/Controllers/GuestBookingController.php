<?php

namespace App\Http\Controllers;

use App\Http\Requests\CancelGuestBookingRequest;
use App\Models\Booking;
use App\Models\ContentPage;
use App\Models\SiteBranding;
use App\Services\BookingService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class GuestBookingController extends Controller
{
    public function show(string $token): Response
    {
        return Inertia::render('bookings/manage', [
            'branding' => SiteBranding::current(),
            'navPages' => $this->navPages(),
            'booking' => $this->booking($token),
        ]);
    }

    public function cancel(CancelGuestBookingRequest $request, string $token, BookingService $bookings): RedirectResponse
    {
        $bookings->cancelByGuest($this->booking($token));

        return to_route('bookings.manage.show', $token)
            ->with('success', 'Booking cancelled.');
    }

    private function booking(string $token): Booking
    {
        return Booking::query()
            ->where('public_token', $token)
            ->with([
                'coachProfile:id,slug,display_name,location,phone',
                'coachService:id,name,duration_minutes,price',
            ])
            ->firstOrFail();
    }

    private function navPages()
    {
        return ContentPage::query()
            ->published()
            ->ordered()
            ->where('slug', '!=', ContentPage::SLUG_HOME)
            ->get(['title', 'slug', 'nav_label']);
    }
}