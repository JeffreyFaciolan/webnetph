import '../css/app.css';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { route as routeFn } from 'ziggy-js';
import { initializeTheme } from './hooks/use-appearance';
import { type Site } from './types';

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

/**
 * Applies the brand colour and favicon from Admin → Site settings.
 */
function applyBranding(site?: Site | null) {
    const root = document.documentElement;

    if (site?.primary_color && hexColorPattern.test(site.primary_color)) {
        const foreground = getReadableForeground(site.primary_color);

        root.style.setProperty('--brand', site.primary_color);
        root.style.setProperty('--brand-foreground', foreground);
        root.style.setProperty('--primary', site.primary_color);
        root.style.setProperty('--sidebar-primary', site.primary_color);
        root.style.setProperty('--ring', site.primary_color);
        root.style.setProperty('--primary-foreground', foreground);
        root.style.setProperty('--sidebar-primary-foreground', foreground);
    }

    if (site?.favicon_url) {
        let favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');

        if (!favicon) {
            favicon = document.createElement('link');
            favicon.rel = 'icon';
            document.head.appendChild(favicon);
        }

        favicon.href = site.favicon_url;
    }
}

createInertiaApp({
    // Public pages pass a complete title from the server (see <Seo>); admin
    // pages pass a short title that gets the CMS suffix.
    title: (title) => (title ? title : appName),
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        applyBranding(props.initialPage.props.site as Site | undefined);
        router.on('success', (event) => {
            applyBranding(event.detail.page.props.site as Site | undefined);
        });

        root.render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
