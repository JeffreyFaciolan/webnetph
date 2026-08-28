import { SiteFooter, SiteHeader } from '@/components/public/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePhilippineLocations } from '@/hooks/use-philippine-locations';
import { usePlatformFormat } from '@/lib/platform-format';
import { type ContentPage, type PaginatedData, type SiteBranding } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, BadgeDollarSign, Dumbbell, MapPin, Monitor, Search, SlidersHorizontal, UserRound } from 'lucide-react';
import { FormEvent, useState } from 'react';

type Sport = {
    id: number;
    name: string;
    slug: string;
};

type Service = {
    id: number;
    name: string;
    duration_minutes: number;
    price: string;
};

type Coach = {
    id: number;
    slug: string;
    display_name: string;
    headline?: string | null;
    bio?: string | null;
    location?: string | null;
    years_experience?: number | null;
    accepts_online_sessions: boolean;
    profile_photo_url?: string | null;
    sports: Sport[];
    services: Service[];
};

type Filters = {
    q: string;
    sport: string;
    province: string;
    city: string;
    online: boolean;
    sort: string;
};

type DirectoryProps = {
    branding: SiteBranding;
    navPages: ContentPage[];
    coaches: PaginatedData<Coach>;
    sports: Sport[];
    filters: Filters;
};

export default function CoachDirectory({ branding, navPages, coaches, sports, filters }: DirectoryProps) {
    const [query, setQuery] = useState(filters.q ?? '');
    const [sport, setSport] = useState(filters.sport ?? '');
    const [province, setProvince] = useState(filters.province ?? '');
    const [city, setCity] = useState(filters.city ?? '');
    const [online, setOnline] = useState(Boolean(filters.online));
    const [sort, setSort] = useState(filters.sort ?? 'latest');
    const { formatMoney } = usePlatformFormat();
    const { provinces, cities, status: locationStatus, citiesLoading } = usePhilippineLocations(province);

    function submit(event: FormEvent) {
        event.preventDefault();
        router.get(
            route('coaches.index'),
            {
                q: query || undefined,
                sport: sport || undefined,
                province: province || undefined,
                city: city || undefined,
                online: online ? 1 : undefined,
                sort: sort === 'latest' ? undefined : sort,
            },
            { preserveState: true, preserveScroll: true },
        );
    }

    return (
        <>
            <Head title="Coaches">
                {branding.favicon_url && <link rel="icon" href={branding.favicon_url} />}
                <meta name="description" content="Browse published sports coaches by sport, location, services, and online availability." />
            </Head>
            <div className="min-h-screen bg-neutral-50 text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
                <SiteHeader branding={branding} navPages={navPages} />

                <main>
                    <section className="border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
                        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                            <div className="max-w-3xl">
                                <Badge variant="secondary" className="w-fit">
                                    Coach directory
                                </Badge>
                                <h1 className="mt-4 text-3xl font-semibold tracking-normal sm:text-4xl lg:text-5xl">Find a sports coach</h1>
                                <p className="mt-4 text-base leading-7 text-neutral-600 dark:text-neutral-300">
                                    Browse published coach profiles, compare services, and find a match by sport or training format.
                                </p>
                            </div>

                            <form onSubmit={submit} className="grid gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_repeat(4,minmax(0,150px))_130px_auto] dark:border-neutral-800 dark:bg-neutral-900">
                                <div className="relative sm:col-span-2 xl:col-span-1">
                                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />
                                    <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search coaches" className="pl-9" />
                                </div>
                                <select
                                    value={sport}
                                    onChange={(event) => setSport(event.target.value)}
                                    className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                >
                                    <option value="">All sports</option>
                                    {sports.map((sport) => (
                                        <option key={sport.id} value={sport.slug}>
                                            {sport.name}
                                        </option>
                                    ))}
                                </select>
                                {locationStatus !== 'unavailable' && (
                                    <>
                                        <select
                                            value={province}
                                            onChange={(event) => {
                                                setProvince(event.target.value);
                                                setCity('');
                                            }}
                                            disabled={locationStatus === 'loading'}
                                            className="border-input bg-background h-10 rounded-md border px-3 text-sm disabled:opacity-50"
                                        >
                                            <option value="">All provinces</option>
                                            {provinces.map((option) => (
                                                <option key={option.code} value={option.code}>
                                                    {option.name}
                                                </option>
                                            ))}
                                        </select>
                                        <select
                                            value={city}
                                            onChange={(event) => setCity(event.target.value)}
                                            disabled={!province || citiesLoading}
                                            className="border-input bg-background h-10 rounded-md border px-3 text-sm disabled:opacity-50"
                                        >
                                            <option value="">{citiesLoading ? 'Loading…' : 'All cities'}</option>
                                            {cities.map((option) => (
                                                <option key={option.code} value={option.code}>
                                                    {option.name}
                                                </option>
                                            ))}
                                        </select>
                                    </>
                                )}
                                <select
                                    value={sort}
                                    onChange={(event) => setSort(event.target.value)}
                                    className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                >
                                    <option value="latest">Newest</option>
                                    <option value="name">Name</option>
                                </select>
                                <label className="border-input bg-background flex h-10 items-center gap-2 rounded-md border px-3 text-sm">
                                    <input type="checkbox" checked={online} onChange={(event) => setOnline(event.target.checked)} className="size-4" />
                                    Online
                                </label>
                                <Button type="submit" className="sm:col-span-2 xl:col-span-1">
                                    <SlidersHorizontal />
                                    Filter
                                </Button>
                            </form>
                        </div>
                    </section>

                    <section className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h2 className="text-xl font-semibold tracking-normal sm:text-2xl">Published coaches</h2>
                                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">{coaches.total} visible profiles</p>
                            </div>
                            <Badge variant="outline">
                                Page {coaches.current_page}
                            </Badge>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {coaches.data.map((coach) => (
                                <article
                                    key={coach.id}
                                    className="flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white md:min-h-[420px] dark:border-neutral-800 dark:bg-neutral-900"
                                >
                                    {coach.profile_photo_url ? (
                                        <img src={coach.profile_photo_url} alt={coach.display_name} className="aspect-video w-full object-cover" />
                                    ) : (
                                        <div className="grid aspect-video place-items-center bg-neutral-100 dark:bg-neutral-800">
                                            <UserRound className="size-10 text-neutral-400" />
                                        </div>
                                    )}
                                    <div className="flex flex-1 flex-col justify-between p-5">
                                        <div>
                                            <div className="flex flex-wrap gap-2">
                                                {coach.sports.slice(0, 3).map((sport) => (
                                                    <Badge key={sport.id} variant="secondary">
                                                        <Dumbbell className="size-3" />
                                                        {sport.name}
                                                    </Badge>
                                                ))}
                                            </div>
                                            <h3 className="mt-4 text-xl font-semibold tracking-normal">{coach.display_name}</h3>
                                            <p className="mt-2 text-sm font-medium text-neutral-700 dark:text-neutral-200">{coach.headline}</p>
                                            <p className="mt-3 line-clamp-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{coach.bio}</p>
                                            <div className="mt-4 flex flex-wrap gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                                                {coach.location && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <MapPin className="size-4" />
                                                        {coach.location}
                                                    </span>
                                                )}
                                                {coach.accepts_online_sessions && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <Monitor className="size-4" />
                                                        Online
                                                    </span>
                                                )}
                                            </div>
                                            {coach.services[0] && (
                                                <div className="mt-4 rounded-lg bg-neutral-50 p-3 text-sm dark:bg-neutral-950">
                                                    <div className="flex items-center gap-2 font-medium">
                                                        <BadgeDollarSign className="size-4" />
                                                        {coach.services[0].name}
                                                    </div>
                                                    <p className="mt-1 text-neutral-600 dark:text-neutral-300">
                                                        {coach.services[0].duration_minutes} min · {formatMoney(coach.services[0].price)}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                        <Button asChild className="mt-5 w-fit" style={{ backgroundColor: branding.primary_color }}>
                                            <Link href={route('coaches.show', coach.slug)} prefetch>
                                                View profile
                                                <ArrowRight />
                                            </Link>
                                        </Button>
                                    </div>
                                </article>
                            ))}
                        </div>

                        {coaches.data.length === 0 && (
                            <div className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                                No published coaches match those filters.
                            </div>
                        )}

                        {coaches.links.length > 3 && (
                            <nav className="flex flex-wrap gap-2">
                                {coaches.links.map((link, index) => (
                                    <Button key={`${link.label}-${index}`} asChild={Boolean(link.url)} variant={link.active ? 'default' : 'outline'} size="sm" disabled={!link.url}>
                                        {link.url ? <Link href={link.url} preserveScroll dangerouslySetInnerHTML={{ __html: link.label }} /> : <span dangerouslySetInnerHTML={{ __html: link.label }} />}
                                    </Button>
                                ))}
                            </nav>
                        )}
                    </section>
                </main>

                <SiteFooter branding={branding} navPages={navPages} />
            </div>
        </>
    );
}
