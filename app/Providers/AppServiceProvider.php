<?php

namespace App\Providers;

use App\Support\PlatformSettings;
use Illuminate\Auth\Events\Registered;
use Illuminate\Auth\Listeners\SendEmailVerificationNotification;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;
use Throwable;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(PlatformSettings::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->applyPlatformTimezone();

        // The app has no EventServiceProvider, so this default Laravel
        // mapping has to be wired up explicitly or new users never get
        // sent their verification email after registering.
        Event::listen(Registered::class, SendEmailVerificationNotification::class);
    }

    /**
     * Coach availability is stored as wall-clock time, so the app timezone has
     * to match the admin-configured one or serialized bookings shift for everyone.
     */
    private function applyPlatformTimezone(): void
    {
        try {
            $timezone = $this->app->make(PlatformSettings::class)->timezone();
        } catch (Throwable) {
            // Settings table is unavailable during install/migrate; keep the config default.
            return;
        }

        if ($timezone === '' || ! in_array($timezone, timezone_identifiers_list(), true)) {
            return;
        }

        config(['app.timezone' => $timezone]);
        date_default_timezone_set($timezone);
    }
}
