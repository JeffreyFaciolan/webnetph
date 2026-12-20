<?php

namespace App\Providers;

use App\Models\Inquiry;
use App\Models\Media;
use App\Models\Page;
use App\Models\Partner;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Project;
use App\Models\TeamMember;
use App\Models\User;
use App\Policies\ContentPolicy;
use App\Policies\InquiryPolicy;
use App\Policies\MediaPolicy;
use App\Policies\PagePolicy;
use App\Policies\UserPolicy;
use App\Support\SiteSettings;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(SiteSettings::class);
    }

    public function boot(): void
    {
        Model::preventLazyLoading(! $this->app->isProduction());

        foreach ([Product::class, ProductCategory::class, Project::class, Partner::class, TeamMember::class] as $model) {
            Gate::policy($model, ContentPolicy::class);
        }

        Gate::policy(Page::class, PagePolicy::class);
        Gate::policy(Media::class, MediaPolicy::class);
        Gate::policy(Inquiry::class, InquiryPolicy::class);
        Gate::policy(User::class, UserPolicy::class);

        // Company details, navigation, footer, branding and the inquiry inbox.
        Gate::define('manage-settings', fn (User $user): bool => $user->isStaff() && $user->isAdmin());

        RateLimiter::for('inquiries', fn (Request $request): array => [
            Limit::perMinute((int) config('cms.inquiries.per_minute', 3))->by('inquiry-minute:'.$request->ip()),
            Limit::perDay((int) config('cms.inquiries.per_day', 20))->by('inquiry-day:'.$request->ip()),
        ]);
    }
}
