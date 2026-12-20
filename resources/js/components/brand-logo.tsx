import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { Building2 } from 'lucide-react';

type BrandLogoProps = {
    className?: string;
    markClassName?: string;
    nameClassName?: string;
    showName?: boolean;
};

/**
 * Logo + company name from Site settings, with a neutral placeholder mark
 * until a logo is uploaded.
 */
export function BrandLogo({ className, markClassName, nameClassName, showName = false }: BrandLogoProps) {
    const { site, name } = usePage<SharedData>().props;
    const companyName = site?.company_name || name;
    const logo = site?.logo;
    const logoDark = site?.logo_dark;

    return (
        <div className={cn('flex min-w-0 items-center gap-2', className)}>
            <div
                className={cn(
                    'flex aspect-square size-8 shrink-0 items-center justify-center overflow-hidden rounded-md',
                    !logo && 'bg-brand text-brand-foreground',
                    markClassName,
                )}
            >
                {logo ? (
                    <>
                        <img src={logo.url} alt="" className={cn('h-full w-full object-contain', logoDark && 'dark:hidden')} />
                        {logoDark && <img src={logoDark.url} alt="" className="hidden h-full w-full object-contain dark:block" />}
                    </>
                ) : (
                    <Building2 className="size-5" aria-hidden="true" />
                )}
            </div>

            {showName && <span className={cn('truncate leading-none font-semibold', nameClassName)}>{companyName}</span>}
        </div>
    );
}
