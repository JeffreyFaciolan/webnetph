import { Container } from '@/components/site/section';
import { ThemeToggle } from '@/components/site/theme-toggle';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { type SharedData, type Site, type SiteLink } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Building2, Menu } from 'lucide-react';

function pathOf(url: string) {
    try {
        return new URL(url, 'http://localhost').pathname.replace(/\/$/, '') || '/';
    } catch {
        return url;
    }
}

function useIsActive() {
    const { url } = usePage();
    const current = pathOf(url.split('?')[0]);

    return (link: SiteLink) => {
        if (link.external) {
            return false;
        }

        const target = pathOf(link.href);
        const homePath = pathOf(route('home'));

        return target === homePath ? current === homePath : current === target || current.startsWith(`${target}/`);
    };
}

export function SiteLogo({ site, className }: { site: Site; className?: string }) {
    return (
        <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
            {site.logo ? (
                <>
                    <img
                        src={site.logo.url}
                        alt=""
                        width={site.logo.width ?? undefined}
                        height={site.logo.height ?? undefined}
                        className={cn('h-9 w-auto max-w-40 object-contain', site.logo_dark && 'dark:hidden')}
                    />
                    {site.logo_dark && <img src={site.logo_dark.url} alt="" className="hidden h-9 w-auto max-w-40 object-contain dark:block" />}
                </>
            ) : (
                <span className="bg-brand text-brand-foreground grid size-9 shrink-0 place-items-center rounded-md" aria-hidden="true">
                    <Building2 className="size-5" />
                </span>
            )}
            <span className="truncate text-base font-semibold text-neutral-950 sm:text-lg dark:text-white">{site.company_name}</span>
        </span>
    );
}

function NavLink({ link, active, className }: { link: SiteLink; active: boolean; className?: string }) {
    if (link.external) {
        return (
            <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
                {link.label}
                <span className="sr-only"> (opens in a new tab)</span>
            </a>
        );
    }

    return (
        <Link href={link.href} prefetch aria-current={active ? 'page' : undefined} className={className}>
            {link.label}
        </Link>
    );
}

export function SiteHeader() {
    const { site } = usePage<SharedData>().props;
    const isActive = useIsActive();
    const contactHref = route('contact');

    return (
        <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:border-neutral-800 dark:bg-neutral-950/90">
            <Container className="flex h-16 items-center justify-between gap-6">
                <Link
                    href={route('home')}
                    className="min-w-0 rounded-md focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
                >
                    <SiteLogo site={site} />
                    <span className="sr-only"> — home</span>
                </Link>

                <nav aria-label="Main" className="hidden lg:block">
                    <ul className="flex items-center gap-1">
                        {site.navigation.map((link) => {
                            const active = isActive(link);

                            return (
                                <li key={link.href + link.label}>
                                    <NavLink
                                        link={link}
                                        active={active}
                                        className={cn(
                                            'rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:hover:bg-neutral-800 dark:hover:text-white',
                                            active ? 'text-brand' : 'text-neutral-700 dark:text-neutral-300',
                                        )}
                                    />
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="flex items-center gap-2">
                    <ThemeToggle />

                    <Link
                        href={contactHref}
                        className="bg-brand text-brand-foreground hidden rounded-md px-4 py-2 text-sm font-semibold shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:outline-none sm:inline-flex"
                    >
                        Contact us
                    </Link>

                    <Sheet>
                        <SheetTrigger asChild>
                            <button
                                type="button"
                                className="grid size-10 place-items-center rounded-md text-neutral-700 hover:bg-neutral-100 lg:hidden dark:text-neutral-200 dark:hover:bg-neutral-800"
                            >
                                <Menu className="size-5" aria-hidden="true" />
                                <span className="sr-only">Open menu</span>
                            </button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[min(20rem,100vw)] gap-0">
                            <SheetHeader className="border-b border-neutral-200 dark:border-neutral-800">
                                <SheetTitle>
                                    <SiteLogo site={site} />
                                </SheetTitle>
                                <SheetDescription className="sr-only">Site navigation</SheetDescription>
                            </SheetHeader>
                            <nav aria-label="Main" className="p-4">
                                <ul className="grid gap-1">
                                    {site.navigation.map((link) => {
                                        const active = isActive(link);

                                        return (
                                            <li key={link.href + link.label}>
                                                <SheetClose asChild>
                                                    <NavLink
                                                        link={link}
                                                        active={active}
                                                        className={cn(
                                                            'block rounded-md px-3 py-3 text-base font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800',
                                                            active ? 'text-brand' : 'text-neutral-800 dark:text-neutral-200',
                                                        )}
                                                    />
                                                </SheetClose>
                                            </li>
                                        );
                                    })}
                                </ul>
                                <SheetClose asChild>
                                    <Link
                                        href={contactHref}
                                        className="bg-brand text-brand-foreground mt-4 block rounded-md px-4 py-3 text-center font-semibold"
                                    >
                                        Contact us
                                    </Link>
                                </SheetClose>
                            </nav>
                        </SheetContent>
                    </Sheet>
                </div>
            </Container>
        </header>
    );
}
