<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOjtInquiryRequest;
use App\Models\AppSetting;
use App\Models\OjtInquiry;
use App\Notifications\NewOjtInquirySubmitted;
use App\Notifications\OjtInquiryConfirmation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Notification;

class PublicInquiryController extends Controller
{
    public function store(StoreOjtInquiryRequest $request): RedirectResponse
    {
        $inquiry = OjtInquiry::query()->create($request->validated());

        Notification::route('mail', $inquiry->email)
            ->notify(new OjtInquiryConfirmation($inquiry));

        $adminAddress = AppSetting::value(
            AppSetting::KEY_INQUIRY_ADMIN_EMAIL,
            config('mail.inquiries.admin_address'),
        );

        if (is_string($adminAddress) && $adminAddress !== '') {
            Notification::route('mail', $adminAddress)
                ->notify(new NewOjtInquirySubmitted($inquiry));
        }

        return back()->with('success', 'Thank you. Your inquiry has been sent.');
    }
}