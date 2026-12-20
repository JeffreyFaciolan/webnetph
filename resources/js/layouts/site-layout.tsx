import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Eye } from 'lucide-react';
import { type ReactNode } from 'react';

/**
 * Public site shell: skip link, header, main landmark, footer. Used as a
 * persistent layout so navigation keeps header state.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
    const { props } = usePage<SharedData & { preview?: boolean }>();

    return (
        <div className="flex min-h-svh flex-col bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
            <a
                href="#main-content"
                className="bg-brand text-brand-foreground sr-only z-50 rounded-md px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
            >
                Skip to content
            </a>

            {props.preview && (
                <div role="status" className="bg-amber-400 text-amber-950">
                    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm font-medium sm:px-6 lg:px-8">
                        <span className="flex items-center gap-2">
                            <Eye className="size-4" aria-hidden="true" />
                            Preview — this view may include unpublished content and is not visible to the public.
                        </span>
                        <Link href={route('admin.dashboard')} className="underline underline-offset-2">
                            Back to CMS
                        </Link>
                    </div>
                </div>
            )}

            <SiteHeader />
            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
                {children}
            </main>
            <SiteFooter />
        </div>
    );
}

export const siteLayout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;
