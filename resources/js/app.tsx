import '../css/app.css';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { route as routeFn } from 'ziggy-js';
import { initializeTheme } from './hooks/use-appearance';
import { type SiteBranding } from './types';

declare global {
    const route: typeof routeFn;
}

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
const hexColorPattern = /^#[0-9A-Fa-f]{6}$/;

function getReadableForeground(hexColor: string) {
    const red = parseInt(hexColor.slice(1, 3), 16) / 255;
    const green = parseInt(hexColor.slice(3, 5), 16) / 255;
    const blue = parseInt(hexColor.slice(5, 7), 16) / 255;
    const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;

    return luminance > 0.58 ? '#111827' : '#ffffff';
}

function applyBrandingTheme(branding?: SiteBranding | null) {
    if (branding?.primary_color && hexColorPattern.test(branding.primary_color)) {
        const foreground = getReadableForeground(branding.primary_color);

        document.documentElement.style.setProperty('--primary', branding.primary_color);
        document.documentElement.style.setProperty('--sidebar-primary', branding.primary_color);
        document.documentElement.style.setProperty('--ring', branding.primary_color);
        document.documentElement.style.setProperty('--primary-foreground', foreground);
        document.documentElement.style.setProperty('--sidebar-primary-foreground', foreground);
    }

    if (branding?.favicon_url) {
        let favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');

        if (!favicon) {
            favicon = document.createElement('link');
            favicon.rel = 'icon';
            document.head.appendChild(favicon);
        }

        favicon.href = branding.favicon_url;
    }
}

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        applyBrandingTheme(props.initialPage.props.branding as SiteBranding | undefined);
        router.on('success', (event) => {
            applyBrandingTheme(event.detail.page.props.branding as SiteBranding | undefined);
        });

        root.render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
