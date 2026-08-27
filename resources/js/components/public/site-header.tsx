import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Button } from '@/components/ui/button';
import { type ContentPage, type SharedData, type SiteBranding } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Dumbbell, Search, UserPlus } from 'lucide-react';

type SiteHeaderProps = {
    branding: SiteBranding;
    navPages: ContentPage[];
};

export function SiteHeader({ branding, navPages }: SiteHeaderProps) {
    const { auth } = usePage<SharedData>().props;

    return (
        <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
            <div className="mx-auto flex min-h-18 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <Link href={route('home')} className="flex min-w-0 items-center gap-3 font-semibold">
                    {branding.logo_url ? (
                        <img src={branding.logo_url} alt="" className="h-10 w-auto max-w-12 shrink-0 object-contain" />
                    ) : (
                        <span className="grid size-10 shrink-0 place-items-center rounded-lg text-white" style={{ backgroundColor: branding.primary_color }}>
                            <Dumbbell className="size-5" />
                        </span>
                    )}
                    <span className="truncate text-lg">{branding.site_name}</span>
                </Link>

                <nav className="hidden items-center gap-1 md:flex">
                    <Button asChild variant="ghost" size="sm">
                        <Link href={route('home')} prefetch>
                            Home
                        </Link>
                    </Button>
                    <Button asChild variant="ghost" size="sm">
                        <Link href={route('coaches.index')} prefetch>
                            Coaches
                        </Link>
                    </Button>
                    {navPages.map((page) => (
                        <Button key={page.slug} asChild variant="ghost" size="sm">
                            <Link href={route('pages.show', page.slug)} prefetch>
                                {page.nav_label ?? page.title}
                            </Link>
                        </Button>
                    ))}
                </nav>

                <div className="flex items-center gap-2">
                    <Button asChild size="sm" className="hidden sm:inline-flex" style={{ backgroundColor: branding.primary_color }}>
                        <Link href={route('coaches.index')} prefetch>
                            <Search />
                            Find Coaches
                        </Link>
                    </Button>
                    {!auth.user && (
                        <Button asChild variant="outline" size="sm" className="hidden lg:inline-flex">
                            <Link href={route('register')} prefetch>
                                <UserPlus />
                                Join as Coach
                            </Link>
                        </Button>
                    )}
                    <AppearanceToggleDropdown />
                    {auth.user ? (
                        <Button asChild variant="outline" size="sm">
                            <Link href={route('dashboard')}>Dashboard</Link>
                        </Button>
                    ) : (
                        <Button asChild variant="outline" size="sm">
                            <Link href={route('login')}>Login</Link>
                        </Button>
                    )}
                </div>
            </div>
        </header>
    );
}

export function SiteFooter({ branding, navPages }: SiteHeaderProps) {
    const { auth } = usePage<SharedData>().props;

    return (
        <footer className="border-t border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
            <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
                <div>
                    <p className="font-semibold">{branding.site_name}</p>
                    <p className="mt-1 max-w-xl text-sm leading-6 text-neutral-600 dark:text-neutral-300">{branding.tagline}</p>
                    <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">Find coaches, request sessions, and manage bookings in one public platform.</p>
                </div>
                <nav className="flex flex-wrap gap-3 text-sm text-neutral-600 dark:text-neutral-300">
                    <Link href={route('home')} className="hover:text-neutral-950 dark:hover:text-white">
                        Home
                    </Link>
                    <Link href={route('coaches.index')} className="hover:text-neutral-950 dark:hover:text-white">
                        Coaches
                    </Link>
                    {!auth.user && (
                        <Link href={route('register')} className="hover:text-neutral-950 dark:hover:text-white">
                            Join as Coach
                        </Link>
                    )}
                    {navPages.map((page) => (
                        <Link key={page.slug} href={route('pages.show', page.slug)} className="hover:text-neutral-950 dark:hover:text-white">
                            {page.nav_label ?? page.title}
                        </Link>
                    ))}
                </nav>
            </div>
        </footer>
    );
}