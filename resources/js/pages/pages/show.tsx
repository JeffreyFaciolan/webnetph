import { SiteFooter, SiteHeader } from '@/components/public/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { type ContentPage, type SiteBranding } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Dumbbell, Search } from 'lucide-react';

type ShowProps = {
    branding: SiteBranding;
    navPages: ContentPage[];
    page: ContentPage;
};

export default function Show({ branding, navPages, page }: ShowProps) {
    return (
        <>
            <Head title={page.title}>
                {branding.favicon_url && <link rel="icon" href={branding.favicon_url} />}
            </Head>
            <div className="min-h-screen bg-neutral-50 text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
                <SiteHeader branding={branding} navPages={navPages} />
                <main>
                    <section className="border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
                        <div className="mx-auto grid min-h-[420px] w-full max-w-7xl content-center gap-5 px-4 py-12 sm:px-6 lg:px-8">
                            <Badge variant="secondary" className="w-fit">
                                <Dumbbell className="size-3" />
                                {page.nav_label ?? page.title}
                            </Badge>
                            <div className="max-w-4xl">
                                <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">{page.hero_title ?? page.title}</h1>
                                {page.hero_subtitle && <p className="mt-5 text-lg leading-8 text-neutral-600 dark:text-neutral-300">{page.hero_subtitle}</p>}
                            </div>
                            <div className="mt-2 flex flex-wrap gap-3">
                                <Button asChild className="w-fit" style={{ backgroundColor: branding.primary_color }}>
                                    <Link href={route('coaches.index')} prefetch>
                                        <Search />
                                        Find coaches
                                    </Link>
                                </Button>
                                <Button asChild variant="outline" className="w-fit">
                                    <Link href={route('home')}>
                                        Platform home
                                        <ArrowRight />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </section>

                    <section className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:px-8">
                        <aside className="rounded-lg border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
                            <h2 className="text-base font-semibold">{page.title}</h2>
                            {page.excerpt && <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{page.excerpt}</p>}
                        </aside>
                        <article className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
                            <div className="grid gap-4 text-base leading-8 text-neutral-700 dark:text-neutral-300">
                                {(page.body ?? '')
                                    .split('\n')
                                    .filter(Boolean)
                                    .map((paragraph) => (
                                        <p key={paragraph}>{paragraph}</p>
                                    ))}
                            </div>
                        </article>
                    </section>
                </main>
                <SiteFooter branding={branding} navPages={navPages} />
            </div>
        </>
    );
}