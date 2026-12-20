<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Requests\Site\StoreInquiryRequest;
use App\Models\Inquiry;
use App\Models\Page;
use App\Notifications\InquiryReceived;
use App\Support\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Throwable;

class InquiryController extends Controller
{
    public function store(StoreInquiryRequest $request, SiteSettings $settings): RedirectResponse
    {
        $successMessage = Page::findByKey(Page::KEY_CONTACT)?->section('form')['success_message']
            ?? 'Thank you. Your message has been sent and we will get back to you soon.';

        // Honeypot or time-trap hit: answer like a success so bots learn nothing.
        if ($request->isLikelySpam()) {
            Log::info('Inquiry discarded by spam protection.', ['ip' => $request->ip()]);

            return back()->with('success', $successMessage);
        }

        $inquiry = Inquiry::query()->create([
            ...$request->safe()->only(['name', 'email', 'phone', 'company', 'subject', 'message', 'product_id']),
            'source_url' => Str::limit((string) url()->previous(), 490, ''),
            'ip_address' => $request->ip(),
            'user_agent' => Str::limit((string) $request->userAgent(), 490, ''),
        ]);

        $recipient = $settings->get('inquiry_recipient_email');

        if (filled($recipient)) {
            try {
                Notification::route('mail', $recipient)->notify(new InquiryReceived($inquiry));
            } catch (Throwable $exception) {
                // The inquiry is saved and visible in the CMS even if mail fails.
                report($exception);
            }
        } else {
            Log::warning('Inquiry stored but no inquiry recipient email is configured.', ['inquiry_id' => $inquiry->id]);
        }

        return back()->with('success', $successMessage);
    }
}
