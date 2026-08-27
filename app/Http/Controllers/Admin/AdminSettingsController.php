<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateAdminSettingsRequest;
use App\Http\Requests\Admin\UpdatePlatformSettingsRequest;
use App\Models\AppSetting;
use App\Notifications\AdminSettingsTestEmail;
use App\Support\PlatformSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminSettingsController extends Controller
{
    public function __construct(private readonly PlatformSettings $settings) {}

    public function edit(): Response
    {
        return Inertia::render('admin/settings', [
            'notificationSettings' => [
                'inquiry_admin_email' => $this->settings->inquiryAdminEmail(),
            ],
            'platformSettings' => [
                'currency' => $this->settings->currency(),
                'locale' => $this->settings->locale(),
                'timezone' => $this->settings->timezone(),
                'date_format' => $this->settings->dateFormat(),
                'booking_min_notice_hours' => $this->settings->bookingMinNoticeHours(),
                'booking_max_advance_days' => $this->settings->bookingMaxAdvanceDays(),
                'booking_cancel_cutoff_hours' => $this->settings->bookingCancelCutoffHours(),
                'coach_trial_days' => $this->settings->coachTrialDays(),
                'coach_grace_days' => $this->settings->coachGraceDays(),
                'review_auto_approve' => $this->settings->reviewAutoApprove(),
                'review_flag_rating' => $this->settings->reviewFlagRating(),
            ],
            'timezoneOptions' => timezone_identifiers_list(),
            'dateFormatOptions' => PlatformSettings::DATE_FORMATS,
        ]);
    }

    public function update(UpdateAdminSettingsRequest $request): RedirectResponse
    {
        AppSetting::setValue(
            AppSetting::KEY_INQUIRY_ADMIN_EMAIL,
            $request->validated('inquiry_admin_email'),
            $request->user()->id,
        );

        return back()->with('success', 'Settings have been updated.');
    }

    public function updatePlatform(UpdatePlatformSettingsRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->settings->put([
            AppSetting::KEY_CURRENCY => $validated['currency'],
            AppSetting::KEY_LOCALE => $validated['locale'],
            AppSetting::KEY_TIMEZONE => $validated['timezone'],
            AppSetting::KEY_DATE_FORMAT => $validated['date_format'],
            AppSetting::KEY_BOOKING_MIN_NOTICE_HOURS => $validated['booking_min_notice_hours'],
            AppSetting::KEY_BOOKING_MAX_ADVANCE_DAYS => $validated['booking_max_advance_days'],
            AppSetting::KEY_BOOKING_CANCEL_CUTOFF_HOURS => $validated['booking_cancel_cutoff_hours'],
            AppSetting::KEY_COACH_TRIAL_DAYS => $validated['coach_trial_days'],
            AppSetting::KEY_COACH_GRACE_DAYS => $validated['coach_grace_days'],
            AppSetting::KEY_REVIEW_AUTO_APPROVE => (bool) ($validated['review_auto_approve'] ?? false),
            AppSetting::KEY_REVIEW_FLAG_RATING => $validated['review_flag_rating'],
        ], $request->user()->id);

        return back()->with('success', 'Platform settings have been updated.');
    }

    public function sendTestEmail(UpdateAdminSettingsRequest $request): RedirectResponse
    {
        $email = $request->validated('inquiry_admin_email');

        try {
            Notification::route('mail', $email)
                ->notifyNow(new AdminSettingsTestEmail($request->user()->name));
        } catch (Throwable $exception) {
            report($exception);

            return back()
                ->withErrors(['test_email' => 'The test email could not be sent. Check the SMTP host, port, encryption, username, and password.'])
                ->withInput();
        }

        return back()->with('success', "Test email has been sent to {$email}.");
    }
}