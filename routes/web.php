<?php

use App\Http\Controllers\Admin\ContentActionController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\InquiryController as AdminInquiryController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\PageController as AdminPageController;
use App\Http\Controllers\Admin\PartnerController as AdminPartnerController;
use App\Http\Controllers\Admin\PreviewController;
use App\Http\Controllers\Admin\ProductCategoryController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ProjectController;
use App\Http\Controllers\Admin\SiteSettingsController;
use App\Http\Controllers\Admin\TeamMemberController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Site\AboutController;
use App\Http\Controllers\Site\ContactController;
use App\Http\Controllers\Site\HomeController;
use App\Http\Controllers\Site\InquiryController;
use App\Http\Controllers\Site\MediaFileController;
use App\Http\Controllers\Site\OfferingController;
use App\Http\Controllers\Site\PageController;
use App\Http\Controllers\Site\PartnerController;
use App\Http\Controllers\Site\PortfolioController;
use App\Http\Controllers\Site\RobotsController;
use App\Http\Controllers\Site\SitemapController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public site
|--------------------------------------------------------------------------
| Every query behind these routes goes through the Publishable::published()
| scope, so drafts and future-scheduled content return 404.
*/

Route::get('media/{path}', MediaFileController::class)->where('path', '.*')->name('media.show');
Route::get('sitemap.xml', SitemapController::class)->name('sitemap');
Route::get('robots.txt', RobotsController::class)->name('robots');

Route::get('/', HomeController::class)->name('home');
Route::get('about', AboutController::class)->name('about');

Route::get('products-and-services', [OfferingController::class, 'index'])->name('offerings.index');
Route::get('products-and-services/{category:slug}', [OfferingController::class, 'category'])->name('offerings.category');
Route::get('products-and-services/{category:slug}/{product:slug}', [OfferingController::class, 'show'])->name('offerings.show');

Route::get('portfolio', [PortfolioController::class, 'index'])->name('portfolio.index');
Route::get('portfolio/{project:slug}', [PortfolioController::class, 'show'])->name('portfolio.show');

Route::get('partners', PartnerController::class)->name('partners');

Route::get('contact', ContactController::class)->name('contact');
Route::post('contact', [InquiryController::class, 'store'])->middleware('throttle:inquiries')->name('inquiries.store');

/*
|--------------------------------------------------------------------------
| Admin CMS
|--------------------------------------------------------------------------
| "staff" lets active admins and editors in; policies decide the rest.
*/

Route::prefix('admin')->name('admin.')->middleware(['auth', 'staff'])->group(function () {
    Route::get('/', DashboardController::class)->name('dashboard');

    Route::resource('pages', AdminPageController::class)->except('show');
    Route::resource('categories', ProductCategoryController::class)->except('show')->parameters(['categories' => 'category']);
    Route::resource('products', ProductController::class)->except('show');
    Route::resource('projects', ProjectController::class)->except('show');
    Route::resource('partners', AdminPartnerController::class)->except('show');
    Route::resource('team', TeamMemberController::class)->except('show')->parameters(['team' => 'teamMember']);

    $types = implode('|', array_keys(ContentActionController::TYPES));
    Route::post('content/{type}/reorder', [ContentActionController::class, 'reorder'])->where('type', $types)->name('content.reorder');
    Route::post('content/{type}/{id}/publish', [ContentActionController::class, 'publish'])->where(['type' => $types, 'id' => '[0-9]+'])->name('content.publish');
    Route::post('content/{type}/{id}/unpublish', [ContentActionController::class, 'unpublish'])->where(['type' => $types, 'id' => '[0-9]+'])->name('content.unpublish');
    Route::get('preview/{type}/{id}', PreviewController::class)->where(['type' => $types, 'id' => '[0-9]+'])->name('preview');

    Route::get('media', [MediaController::class, 'index'])->name('media.index');
    Route::get('media/browse', [MediaController::class, 'browse'])->name('media.browse');
    Route::post('media', [MediaController::class, 'store'])->middleware('throttle:60,1')->name('media.store');
    Route::put('media/{media}', [MediaController::class, 'update'])->name('media.update');
    Route::delete('media/{media}', [MediaController::class, 'destroy'])->name('media.destroy');

    Route::get('inquiries', [AdminInquiryController::class, 'index'])->name('inquiries.index');
    Route::get('inquiries/{inquiry}', [AdminInquiryController::class, 'show'])->name('inquiries.show');
    Route::put('inquiries/{inquiry}', [AdminInquiryController::class, 'update'])->name('inquiries.update');
    Route::delete('inquiries/{inquiry}', [AdminInquiryController::class, 'destroy'])->name('inquiries.destroy');

    Route::get('users', [UserController::class, 'index'])->name('users.index');
    Route::post('users', [UserController::class, 'store'])->name('users.store');
    Route::put('users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

    Route::get('settings', [SiteSettingsController::class, 'edit'])->name('settings.edit');
    Route::put('settings', [SiteSettingsController::class, 'update'])->name('settings.update');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';

// Legal and other custom pages, e.g. /privacy-policy. Must stay last.
Route::get('{page:slug}', PageController::class)->where('page', '[a-z0-9]+(?:-[a-z0-9]+)*')->name('pages.show');
