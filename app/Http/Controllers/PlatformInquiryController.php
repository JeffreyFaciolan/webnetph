<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePlatformInquiryRequest;
use App\Models\AppSetting;
use App\Notifications\PlatformInquiryReceived;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;

class PlatformInquiryController extends Controller
{
    /**
     * Relays the homepage's general inquiry form straight to the admin
     * alert inbox. Intentionally not persisted — see PlatformInquiryReceived.
     */
    public function store(StorePlatformInquiryRequest $request): RedirectResponse
    {
        $adminEmail = AppSetting::value(
            AppSetting::KEY_ADMIN_ALERT_EMAIL,
            config('mail.admin_address'),
        );

        if (is_string($adminEmail) && $adminEmail !== '') {
            Notification::route('mail', $adminEmail)
                ->notify(new PlatformInquiryReceived($request->validated()));
        } else {
            Log::warning('Platform inquiry submitted but no admin alert email is configured; message was not delivered.', [
                'email' => $request->validated('email'),
            ]);
        }

        return back()->with('success', 'Thank you. Your message has been sent.');
    }
}
