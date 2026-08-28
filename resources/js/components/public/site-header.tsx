import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Button } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { type ContentPage, type SharedData, type SiteBranding } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Dumbbell, Menu, Search, UserPlus } from 'lucide-react';
import { useState } from 'react';

type SiteHeaderProps = {
    branding: SiteBranding;
    navPages: ContentPage[];
};

export function SiteHeader({ branding, navPages }: SiteHeaderProps) {
    const { auth } = usePage<SharedData>().props;
    const [menuOpen, setMenuOpen] = useState(false);

    const navLinks = [
        { label: 'Home', href: route('home') },
        { label: 'Coaches', href: route('coaches.index') },
        ...navPages.map((page) => ({ label: page.nav_label ?? page.title, href: route('pages.show', page.slug) })),
    ];

    return (
        <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
            <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:min-h-18 sm:px-6 lg:px-8">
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
                    {navLinks.map((link) => (
                        <Button key={link.label} asChild variant="ghost" size="sm">
                            <Link href={link.href} prefetch>
                                {link.label}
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
                        <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                            <Link href={route('dashboard')}>Dashboard</Link>
                        </Button>
                    ) : (
                        <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                            <Link href={route('login')}>Login</Link>
                        </Button>
                    )}

                    <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                        <SheetTrigger asChild>
                            <Button variant="outline" size="icon" className="md:hidden">
                                <Menu />
                                <span className="sr-only">Open menu</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="flex w-72 flex-col gap-0">
                            <SheetHeader>
                                <SheetTitle className="flex items-center gap-2">
                                    {branding.logo_url ? (
                                        <img src={branding.logo_url} alt="" className="h-8 w-auto max-w-10 object-contain" />
                                    ) : (
                                        <span
                                            className="grid size-8 shrink-0 place-items-center rounded-md text-white"
                                            style={{ backgroundColor: branding.primary_color }}
                                        >
                                            <Dumbbell className="size-4" />
                                        </span>
                                    )}
                                    <span className="truncate">{branding.site_name}</span>
                                </SheetTitle>
                            </SheetHeader>

                            <nav className="flex flex-col gap-1 px-6">
                                {navLinks.map((link) => (
                                    <SheetClose asChild key={link.label}>
                                        <Link href={link.href} prefetch className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800">
                                            {link.label}
                                        </Link>
                                    </SheetClose>
                                ))}
                            </nav>

                            <div className="mt-auto flex flex-col gap-2 border-t border-neutral-200 p-6 dark:border-neutral-800">
                                <SheetClose asChild>
                                    <Button asChild style={{ backgroundColor: branding.primary_color }}>
                                        <Link href={route('coaches.index')} prefetch>
                                            <Search />
                                            Find Coaches
                                        </Link>
                                    </Button>
                                </SheetClose>
                                {!auth.user && (
                                    <SheetClose asChild>
                                        <Button asChild variant="outline">
                                            <Link href={route('register')} prefetch>
                                                <UserPlus />
                                                Join as Coach
                                            </Link>
                                        </Button>
                                    </SheetClose>
                                )}
                                <SheetClose asChild>
                                    <Button asChild variant="outline">
                                        {auth.user ? <Link href={route('dashboard')}>Dashboard</Link> : <Link href={route('login')}>Login</Link>}
                                    </Button>
                                </SheetClose>
                            </div>
                        </SheetContent>
                    </Sheet>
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