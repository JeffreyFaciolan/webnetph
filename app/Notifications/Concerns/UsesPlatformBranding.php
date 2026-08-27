<?php

namespace App\Notifications\Concerns;

use App\Models\SiteBranding;
use App\Support\PlatformSettings;
use Illuminate\Support\Carbon;

trait UsesPlatformBranding
{
    protected function siteName(): string
    {
        return SiteBranding::current()->site_name ?: config('app.name');
    }

    protected function formatMoment(?Carbon $moment): string
    {
        if ($moment === null) {
            return 'not set';
        }

        return $moment->copy()
            ->setTimezone(app(PlatformSettings::class)->timezone())
            ->format('D, j M Y \a\t g:i A');
    }

    protected function formatDay(?Carbon $moment): string
    {
        if ($moment === null) {
            return 'not set';
        }

        return $moment->copy()
            ->setTimezone(app(PlatformSettings::class)->timezone())
            ->format('j M Y');
    }

    protected function formatAmount(string|float|int|null $amount): string
    {
        $settings = app(PlatformSettings::class);

        return $settings->currency().' '.number_format((float) $amount, 2);
    }
}
