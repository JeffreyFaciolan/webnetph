import InputError from '@/components/input-error';
import { SiteFooter, SiteHeader } from '@/components/public/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePlatformFormat } from '@/lib/platform-format';
import { type ContentPage, type SharedData, type SiteBranding } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowRight, BadgeDollarSign, CalendarCheck2, Dumbbell, MapPin, Monitor, Search, ShieldCheck, UserRound, UsersRound } from 'lucide-react';
import { FormEvent } from 'react';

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

type WelcomeProps = {
    branding: SiteBranding;
    homePage?: ContentPage | null;
    navPages: ContentPage[];
    coaches: Coach[];
};

export default function Welcome({ branding, homePage, navPages, coaches }: WelcomeProps) {
    const { flash } = usePage<SharedData>().props;
    const { formatMoney } = usePlatformFormat();
    const heroTitle = homePage?.hero_title ?? 'Find the right sports coach and book training faster.';
    const heroSubtitle =
        homePage?.hero_subtitle ??
        branding.tagline ??
        'Browse local coach profiles, compare services by sport, and request available sessions without creating a guest account.';
    const hasHeroBanner = Boolean(branding.hero_banner_url);
    const heroStyle = hasHeroBanner ? { backgroundImage: `url("${branding.hero_banner_url}")` } : undefined;

    return (
        <>
            <Head title="Sports Coach Platform">
                {branding.favicon_url && <link rel="icon" href={branding.favicon_url} />}
                <meta name="description" content="Find sports coaches, compare coaching services, and request available training sessions online." />
            </Head>
            <div className="min-h-screen bg-neutral-50 text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
                <SiteHeader branding={branding} navPages={navPages} />

                <main>
                    <section
                        className={`relative overflow-hidden border-b border-neutral-200 bg-cover bg-center dark:border-neutral-800 ${hasHeroBanner ? 'bg-neutral-950' : 'bg-white dark:bg-neutral-950'}`}
                        style={heroStyle}
                    >
                        {hasHeroBanner && <div className="absolute inset-0 bg-black/60" />}
                        <div className="relative mx-auto grid min-h-[560px] w-full max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:px-8">
                            <div className="flex flex-col justify-center gap-6">
                                <Badge variant="secondary" className={`w-fit ${hasHeroBanner ? 'bg-white/90 text-neutral-950 hover:bg-white/90' : ''}`}>
                                    Coach discovery and booking
                                </Badge>
                                <div className="max-w-4xl">
                                    <h1 className={`text-4xl font-semibold tracking-normal sm:text-5xl lg:text-6xl ${hasHeroBanner ? 'text-white' : ''}`}>{heroTitle}</h1>
                                    <p className={`mt-5 max-w-3xl text-lg leading-8 ${hasHeroBanner ? 'text-neutral-100' : 'text-neutral-600 dark:text-neutral-300'}`}>{heroSubtitle}</p>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    <Button asChild style={{ backgroundColor: branding.primary_color }}>
                                        <Link href={route('coaches.index')} prefetch>
                                            Find coaches
                                            <Search />
                                        </Link>
                                    </Button>
                                    <Button asChild variant={hasHeroBanner ? 'secondary' : 'outline'}>
                                        <Link href={route('register')} prefetch>
                                            Join as coach
                                            <ArrowRight />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                            <div className="grid content-between rounded-lg border border-white/30 bg-white/90 p-5 shadow-sm backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/90">
                                <div className="grid gap-3">
                                    <FeatureRow icon={Search} color={branding.primary_color} label="Search by sport, service, or location" />
                                    <FeatureRow icon={CalendarCheck2} color={branding.primary_color} label="Request sessions from coach availability" />
                                    <FeatureRow icon={ShieldCheck} color={branding.primary_color} label="Published, verified coach profiles" />
                                </div>
                                <div className="mt-8 rounded-lg bg-white p-4 dark:bg-neutral-950">
                                    <p className="text-sm font-medium">{homePage?.excerpt ?? 'A simple public booking path for athletes, parents, and coaches.'}</p>
                                    <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{branding.tagline}</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
                        <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-8 sm:px-6 md:grid-cols-3 lg:px-8">
                            <Metric icon={UsersRound} label="For athletes" value="Compare coaches and request sessions from one place." />
                            <Metric icon={Dumbbell} label="For coaches" value="Publish services, manage availability, and track bookings." />
                            <Metric icon={CalendarCheck2} label="For teams" value="Keep inquiry and booking workflows organized as the platform grows." />
                        </div>
                    </section>

                    <section id="featured-coaches" className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-12 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h2 className="text-3xl font-semibold tracking-normal">Featured coaches</h2>
                                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">Start with published coaches who are ready to receive booking requests.</p>
                            </div>
                            <Badge variant="outline">{coaches.length} shown</Badge>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {coaches.map((coach) => (
                                <article key={coach.id} className="flex min-h-[420px] flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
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

                        {coaches.length === 0 && (
                            <div className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                                No published coaches yet. Coach profiles will appear here after they are completed and published.
                            </div>
                        )}

                        <Button asChild variant="outline" className="w-fit">
                            <Link href={route('coaches.index')} prefetch>
                                Browse all coaches
                                <ArrowRight />
                            </Link>
                        </Button>
                    </section>

                    <section className="border-y border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
                        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:px-8">
                            <div>
                                <Badge variant="secondary">How it works</Badge>
                                <h2 className="mt-3 text-2xl font-semibold tracking-normal">A direct path from profile to session.</h2>
                            </div>
                            <div className="grid gap-4 md:grid-cols-3">
                                <Step number="01" title="Find a coach" text="Browse public coach profiles by sport, location, service, and online session support." />
                                <Step number="02" title="Request a slot" text="Choose a service and send a booking request based on the coach's availability." />
                                <Step number="03" title="Manage the booking" text="Guests can keep a private booking link while coaches confirm, complete, or cancel requests." />
                            </div>
                        </div>
                    </section>

                    {homePage?.body && (
                        <section className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:px-8">
                            <div>
                                <Badge variant="secondary">Platform overview</Badge>
                                <h2 className="mt-3 text-2xl font-semibold tracking-normal">{homePage.title}</h2>
                            </div>
                            <div className="grid gap-4 text-base leading-8 text-neutral-600 dark:text-neutral-300">
                                {homePage.body
                                    .split('\n')
                                    .filter(Boolean)
                                    .map((paragraph) => (
                                        <p key={paragraph}>{paragraph}</p>
                                    ))}
                            </div>
                        </section>
                    )}

                    <section id="platform-inquiry" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                        <div className="grid gap-6 rounded-lg border border-neutral-200 bg-white p-6 lg:grid-cols-[320px_minmax(0,1fr)] dark:border-neutral-800 dark:bg-neutral-900">
                            <div>
                                <h2 className="text-2xl font-semibold tracking-normal">Platform inquiry</h2>
                                <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                                    Send a general message about coaching, partnerships, or platform support.
                                </p>
                                {flash?.success && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">{flash.success}</p>}
                            </div>
                            <GeneralInquiryForm color={branding.primary_color} />
                        </div>
                    </section>
                </main>

                <SiteFooter branding={branding} navPages={navPages} />
            </div>
        </>
    );
}

function FeatureRow({ icon: Icon, color, label }: { icon: typeof Search; color: string; label: string }) {
    return (
        <div className="flex items-center gap-3 rounded-lg bg-white p-4 dark:bg-neutral-950">
            <Icon className="size-5" style={{ color }} />
            <span className="text-sm font-medium">{label}</span>
        </div>
    );
}

function Metric({ icon: Icon, label, value }: { icon: typeof UsersRound; label: string; value: string }) {
    return (
        <div className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
            <div className="flex items-center gap-2 font-medium">
                <Icon className="size-5 text-emerald-600" />
                {label}
            </div>
            <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{value}</p>
        </div>
    );
}

function Step({ number, title, text }: { number: string; title: string; text: string }) {
    return (
        <div className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
            <Badge variant="outline">{number}</Badge>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{text}</p>
        </div>
    );
}

function GeneralInquiryForm({ color }: { color: string }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        full_name: '',
        email: '',
        phone: '',
        school: '',
        course: '',
        year_level: '',
        message: '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        post(route('inquiries.store'), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    }

    return (
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
            <Field label="Full name" error={errors.full_name}>
                <Input value={data.full_name} onChange={(event) => setData('full_name', event.target.value)} />
            </Field>
            <Field label="Email" error={errors.email}>
                <Input type="email" value={data.email} onChange={(event) => setData('email', event.target.value)} />
            </Field>
            <Field label="Phone" error={errors.phone}>
                <Input value={data.phone} onChange={(event) => setData('phone', event.target.value)} />
            </Field>
            <Field label="Club or organization" error={errors.school}>
                <Input value={data.school} onChange={(event) => setData('school', event.target.value)} />
            </Field>
            <Field label="Sport or service interest" error={errors.course}>
                <Input value={data.course} onChange={(event) => setData('course', event.target.value)} />
            </Field>
            <Field label="Role or age group" error={errors.year_level}>
                <Input value={data.year_level} onChange={(event) => setData('year_level', event.target.value)} />
            </Field>
            <Field label="Message" error={errors.message} className="md:col-span-2">
                <textarea
                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-32 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    value={data.message}
                    onChange={(event) => setData('message', event.target.value)}
                />
            </Field>
            <div className="md:col-span-2">
                <Button type="submit" disabled={processing} style={{ backgroundColor: color }}>
                    Send inquiry
                </Button>
            </div>
        </form>
    );
}

function Field({ label, error, className = '', children }: { label: string; error?: string; className?: string; children: React.ReactNode }) {
    return (
        <div className={`grid gap-2 ${className}`}>
            <Label>{label}</Label>
            {children}
            <InputError message={error} />
        </div>
    );
}
