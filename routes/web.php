<?php

use App\Http\Controllers\Admin\AdminSettingsController;
use App\Http\Controllers\Admin\BrandingController;
use App\Http\Controllers\Admin\CoachManagerController;
use App\Http\Controllers\Admin\ContentPageController;
use App\Http\Controllers\Admin\InquiryController;
use App\Http\Controllers\Admin\OjtProgramController;
use App\Http\Controllers\Admin\PaymentController as AdminPaymentController;
use App\Http\Controllers\Admin\PlatformPaymentMethodController;
use App\Http\Controllers\Admin\ReviewController as AdminReviewController;
use App\Http\Controllers\Admin\SubscriptionPlanController;
use App\Http\Controllers\Admin\UserAccessController;
use App\Http\Controllers\Admin\UserManagerController;
use App\Http\Controllers\Coach\AvailabilityController as CoachAvailabilityController;
use App\Http\Controllers\Coach\BillingController as CoachBillingController;
use App\Http\Controllers\Coach\BookingController as CoachBookingController;
use App\Http\Controllers\Coach\ProfileController as CoachProfileController;
use App\Http\Controllers\Coach\ReviewController as CoachReviewController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GuestBookingController;
use App\Http\Controllers\GuestReviewController;
use App\Http\Controllers\LocationController;
use App\Http\Controllers\PaymentProofController;
use App\Http\Controllers\PublicBookingController;
use App\Http\Controllers\PublicCoachController;
use App\Http\Controllers\PublicContentPageController;
use App\Http\Controllers\PublicInquiryController;
use App\Http\Controllers\PublicOjtProgramController;
use App\Models\CmsModule;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

Route::get('uploaded-assets/{path}', function (string $path): BinaryFileResponse {
    $path = ltrim(str_replace('\\', '/', $path), '/');
    $allowedDirectories = ['branding/', 'ojt-programs/', 'coach-profiles/'];

    abort_unless(collect($allowedDirectories)->contains(fn (string $directory) => str_starts_with($path, $directory)), 404);
    abort_unless(Storage::disk('public')->exists($path), 404);

    return response()->file(Storage::disk('public')->path($path));
})->where('path', '.*')->name('uploaded-assets.show');

Route::get('/', [PublicOjtProgramController::class, 'index'])->name('home');
Route::get('coaches', [PublicCoachController::class, 'index'])->name('coaches.index');
Route::get('programs/{ojtProgram:slug}', [PublicOjtProgramController::class, 'show'])->name('programs.show');
Route::post('inquiries', [PublicInquiryController::class, 'store'])->name('inquiries.store');
Route::get('reviews/{token}', [GuestReviewController::class, 'show'])->name('reviews.show');
Route::post('reviews/{token}', [GuestReviewController::class, 'store'])->name('reviews.store');

Route::prefix('locations')->name('locations.')->group(function () {
    Route::get('provinces', [LocationController::class, 'provinces'])->name('provinces');
    Route::get('cities', [LocationController::class, 'cities'])->name('cities');
});

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('payments/{coachPayment}/proof', PaymentProofController::class)->name('payments.proof.show');

    Route::prefix('coach')->name('coach.')->middleware(['verified', 'coach'])->group(function () {
        Route::get('profile', [CoachProfileController::class, 'edit'])->name('profile.edit');
        Route::put('profile', [CoachProfileController::class, 'update'])->name('profile.update');
        Route::get('availability', [CoachAvailabilityController::class, 'edit'])->name('availability.edit');
        Route::put('availability', [CoachAvailabilityController::class, 'update'])->name('availability.update');
        Route::get('bookings', [CoachBookingController::class, 'index'])->name('bookings.index');
        Route::put('bookings/{booking}/status', [CoachBookingController::class, 'updateStatus'])->name('bookings.status.update');
        Route::get('reviews', [CoachReviewController::class, 'index'])->name('reviews.index');
        Route::put('reviews/{coachReview}/reply', [CoachReviewController::class, 'reply'])->name('reviews.reply');
        Route::get('billing', [CoachBillingController::class, 'index'])->name('billing.index');
        Route::post('billing/payments', [CoachBillingController::class, 'store'])->name('billing.payments.store');
    });

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::middleware('admin')->group(function () {
            Route::get('users', [UserManagerController::class, 'index'])->name('users.index');
            Route::get('coaches', [CoachManagerController::class, 'index'])->name('coaches.index');
            Route::put('coaches/{coachProfile}', [CoachManagerController::class, 'update'])->name('coaches.update');
            Route::get('reviews', [AdminReviewController::class, 'index'])->name('reviews.index');
            Route::put('reviews/{coachReview}', [AdminReviewController::class, 'update'])->name('reviews.update');
            Route::get('payments', [AdminPaymentController::class, 'index'])->name('payments.index');
            Route::put('payments/{coachPayment}', [AdminPaymentController::class, 'update'])->name('payments.update');
            Route::post('users', [UserManagerController::class, 'store'])->name('users.store');
            Route::put('users/{user}', [UserManagerController::class, 'update'])->name('users.update');
            Route::delete('users/{user}', [UserManagerController::class, 'destroy'])->name('users.destroy');
            Route::get('access', [UserAccessController::class, 'index'])->name('access.index');
            Route::put('access/{user}', [UserAccessController::class, 'update'])->name('access.update');
            Route::get('settings', [AdminSettingsController::class, 'edit'])->name('settings.edit');
            Route::put('settings', [AdminSettingsController::class, 'update'])->name('settings.update');
            Route::put('settings/platform', [AdminSettingsController::class, 'updatePlatform'])->name('settings.platform.update');
            Route::post('settings/test-email', [AdminSettingsController::class, 'sendTestEmail'])->name('settings.test-email');

            Route::get('plans', [SubscriptionPlanController::class, 'index'])->name('plans.index');
            Route::post('plans', [SubscriptionPlanController::class, 'store'])->name('plans.store');
            Route::put('plans/{subscriptionPlan}', [SubscriptionPlanController::class, 'update'])->name('plans.update');
            Route::delete('plans/{subscriptionPlan}', [SubscriptionPlanController::class, 'destroy'])->name('plans.destroy');

            Route::get('payment-methods', [PlatformPaymentMethodController::class, 'index'])->name('payment-methods.index');
            Route::post('payment-methods', [PlatformPaymentMethodController::class, 'store'])->name('payment-methods.store');
            Route::put('payment-methods/{platformPaymentMethod}', [PlatformPaymentMethodController::class, 'update'])->name('payment-methods.update');
            Route::delete('payment-methods/{platformPaymentMethod}', [PlatformPaymentMethodController::class, 'destroy'])->name('payment-methods.destroy');
        });

        Route::middleware('cms.module:'.CmsModule::SLUG_OJT_PROGRAMS)->group(function () {
            Route::get('programs', [OjtProgramController::class, 'index'])->name('programs.index');
            Route::post('programs', [OjtProgramController::class, 'store'])->name('programs.store');
            Route::put('programs/{ojtProgram}', [OjtProgramController::class, 'update'])->name('programs.update');
            Route::delete('programs/{ojtProgram}/images/{image}', [OjtProgramController::class, 'destroyImage'])->name('programs.images.destroy');
            Route::delete('programs/{ojtProgram}', [OjtProgramController::class, 'destroy'])->name('programs.destroy');
        });

        Route::middleware('cms.module:'.CmsModule::SLUG_INQUIRIES)->group(function () {
            Route::get('inquiries', [InquiryController::class, 'index'])->name('inquiries.index');
            Route::put('inquiries/{inquiry}', [InquiryController::class, 'update'])->name('inquiries.update');
        });

        Route::middleware('cms.module:'.CmsModule::SLUG_CONTENT_PAGES)->group(function () {
            Route::get('pages', [ContentPageController::class, 'index'])->name('pages.index');
            Route::put('pages/{contentPage}', [ContentPageController::class, 'update'])->name('pages.update');
        });

        Route::middleware('cms.module:'.CmsModule::SLUG_BRANDING)->group(function () {
            Route::get('branding', [BrandingController::class, 'edit'])->name('branding.edit');
            Route::put('branding', [BrandingController::class, 'update'])->name('branding.update');
        });
    });
});

Route::get('bookings/manage/{token}', [GuestBookingController::class, 'show'])->name('bookings.manage.show');
Route::put('bookings/manage/{token}/cancel', [GuestBookingController::class, 'cancel'])->name('bookings.manage.cancel');
Route::post('coach/{slug}/bookings', [PublicBookingController::class, 'store'])->name('coaches.bookings.store');
Route::get('coach/{slug}/slots', [PublicCoachController::class, 'slots'])->name('coaches.slots');
Route::post('coach/{slug}/contact', [PublicCoachController::class, 'trackContact'])->name('coaches.contact');
Route::get('coach/{slug}', [PublicCoachController::class, 'show'])->name('coaches.show');

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';

Route::get('{contentPage:slug}', [PublicContentPageController::class, 'show'])->name('pages.show');
