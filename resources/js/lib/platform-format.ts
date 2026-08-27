import { type PlatformSettings, type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

const DATE_STYLES: Record<string, Intl.DateTimeFormatOptions> = {
    short: { month: 'numeric', day: 'numeric', year: 'numeric' },
    medium: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { month: 'long', day: 'numeric', year: 'numeric' },
};

const FALLBACK: PlatformSettings = {
    currency: 'PHP',
    locale: 'en-PH',
    timezone: 'Asia/Manila',
    date_format: 'medium',
};

export function formatMoney(value: number | string | null | undefined, platform: PlatformSettings = FALLBACK): string {
    const amount = Number(value ?? 0);

    return new Intl.NumberFormat(platform.locale, {
        style: 'currency',
        currency: platform.currency,
    }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatDate(value: string | null | undefined, platform: PlatformSettings = FALLBACK): string {
    if (!value) {
        return 'not set';
    }

    return new Intl.DateTimeFormat(platform.locale, {
        ...(DATE_STYLES[platform.date_format] ?? DATE_STYLES.medium),
        timeZone: platform.timezone,
    }).format(new Date(value));
}

export function formatDateTime(value: string | null | undefined, platform: PlatformSettings = FALLBACK): string {
    if (!value) {
        return 'not set';
    }

    return new Intl.DateTimeFormat(platform.locale, {
        ...(DATE_STYLES[platform.date_format] ?? DATE_STYLES.medium),
        hour: 'numeric',
        minute: '2-digit',
        timeZone: platform.timezone,
    }).format(new Date(value));
}

/**
 * Formatters bound to the admin-configured currency, locale, and timezone.
 */
export function usePlatformFormat() {
    const platform = usePage<SharedData>().props.platform ?? FALLBACK;

    return {
        platform,
        formatMoney: (value: number | string | null | undefined) => formatMoney(value, platform),
        formatDate: (value: string | null | undefined) => formatDate(value, platform),
        formatDateTime: (value: string | null | undefined) => formatDateTime(value, platform),
    };
}
