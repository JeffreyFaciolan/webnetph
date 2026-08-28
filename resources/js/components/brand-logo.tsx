import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import AppLogoIcon from './app-logo-icon';

type BrandLogoProps = {
    className?: string;
    markClassName?: string;
    iconClassName?: string;
    imageClassName?: string;
    nameClassName?: string;
    showName?: boolean;
};

export function BrandLogo({ className, markClassName, iconClassName, imageClassName, nameClassName, showName = false }: BrandLogoProps) {
    const { branding, name } = usePage<SharedData>().props;
    const siteName = branding?.site_name || name || 'Sports Coach Platform';
    const logoUrl = branding?.logo_url;
    const primaryColor = branding?.primary_color;

    return (
        <div className={cn('flex min-w-0 items-center gap-2', className)}>
            <div
                className={cn(
                    'bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 shrink-0 items-center justify-center overflow-hidden rounded-md',
                    markClassName,
                )}
                style={primaryColor ? { backgroundColor: primaryColor } : undefined}
            >
                {logoUrl ? (
                    <img src={logoUrl} alt="" className={cn('h-full w-full object-contain', imageClassName)} />
                ) : (
                    <AppLogoIcon className={cn('size-5 fill-current text-white dark:text-black', iconClassName)} />
                )}
            </div>

            {showName && <span className={cn('truncate leading-none font-semibold', nameClassName)}>{siteName}</span>}
        </div>
    );
}
