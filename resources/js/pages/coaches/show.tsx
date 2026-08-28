import InputError from '@/components/input-error';
import { SiteFooter, SiteHeader } from '@/components/public/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePlatformFormat } from '@/lib/platform-format';
import { type ContentPage, type SiteBranding } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, BadgeDollarSign, CalendarDays, Clock, Dumbbell, Eye, Globe, MapPin, MessageCircle, Monitor, Phone, Send, Star, UserRound } from 'lucide-react';
import { FormEventHandler, useEffect, useMemo, useState } from 'react';

type ContactChannel = {
    type: string;
    label: string;
    value: string;
};

type SlotOption = {
    value: string;
    label: string;
};

type OpenDay = {
    date: string;
    label: string;
    slots: SlotOption[];
};

type Sport = {
    id: number;
    name: string;
    slug: string;
};

type Service = {
    id: number;
    name: string;
    description?: string | null;
    duration_minutes: number;
    price: string;
};

type Availability = {
    id: number;
    weekday: number;
    starts_at: string;
    ends_at: string;
    slot_interval_minutes: number;
};

type Review = {
    id: number;
    reviewer_name: string;
    rating: number;
    title?: string | null;
    body: string;
    submitted_at: string;
    coach_reply?: string | null;
    coach_replied_at?: string | null;
    coach_service?: {
        id: number;
        name: string;
    } | null;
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
    published_at?: string | null;
    sports: Sport[];
    services: Service[];
    availability: Availability[];
    reviews: Review[];
};

type BookingForm = {
    coach_service_id: string;
    starts_at: string;
    guest_name: string;
    guest_email: string;
    guest_phone: string;
    notes: string;
};

type ShowProps = {
    branding: SiteBranding;
    navPages: ContentPage[];
    coach: Coach;
    acceptsBookings: boolean;
    contactChannels: ContactChannel[];
    openDays: OpenDay[];
    reviewSummary: {
        count: number;
        average: number;
    };
    preview?: boolean;
};

export default function CoachShow({ branding, navPages, coach, acceptsBookings, contactChannels, openDays, reviewSummary, preview = false }: ShowProps) {
    const firstService = coach.services[0];
    const { formatMoney } = usePlatformFormat();
    const [days, setDays] = useState<OpenDay[]>(openDays);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [selectedDate, setSelectedDate] = useState('');
    const { data, setData, post, processing, errors, reset } = useForm<BookingForm>({
        coach_service_id: firstService?.id.toString() ?? '',
        starts_at: '',
        guest_name: '',
        guest_email: '',
        guest_phone: '',
        notes: '',
    });

    // Slot length depends on the service duration, so reload whenever it changes.
    useEffect(() => {
        if (!data.coach_service_id || data.coach_service_id === firstService?.id.toString()) {
            return;
        }

        let cancelled = false;
        setLoadingSlots(true);

        fetch(route('coaches.slots', { slug: coach.slug, service_id: data.coach_service_id }), {
            headers: { Accept: 'application/json' },
        })
            .then((response) => (response.ok ? response.json() : Promise.reject()))
            .then((payload: { data: OpenDay[] }) => {
                if (!cancelled) {
                    setDays(payload.data);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setDays([]);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadingSlots(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [data.coach_service_id, coach.slug, firstService?.id]);

    const slotsForDate = useMemo(() => days.find((day) => day.date === selectedDate)?.slots ?? [], [days, selectedDate]);

    const chooseService = (serviceId: string) => {
        setData((current) => ({ ...current, coach_service_id: serviceId, starts_at: '' }));
        setSelectedDate('');
    };

    const chooseDate = (date: string) => {
        setSelectedDate(date);
        setData('starts_at', '');
    };

    const submit: FormEventHandler = (event) => {
        event.preventDefault();

        post(route('coaches.bookings.store', coach.slug), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setSelectedDate('');
            },
        });
    };

    return (
        <>
            <Head title={coach.display_name}>
                {branding.favicon_url && <link rel="icon" href={branding.favicon_url} />}
                <meta name="description" content={coach.headline ?? `View ${coach.display_name}'s public coaching profile.`} />
                <meta property="og:title" content={coach.display_name} />
                <meta property="og:description" content={coach.headline ?? ''} />
                {coach.profile_photo_url && <meta property="og:image" content={coach.profile_photo_url} />}
            </Head>
            <div className="min-h-screen bg-neutral-50 text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
                {preview && (
                    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 bg-amber-500 px-4 py-2 text-center text-sm font-medium text-amber-950">
                        <Eye className="size-4 shrink-0" />
                        <span>
                            Preview mode — this is how your public profile looks{coach.published_at ? '' : ' once published'}.
                        </span>
                        <Link href={route('coach.profile.edit')} className="underline underline-offset-2">
                            Back to editor
                        </Link>
                    </div>
                )}
                <SiteHeader branding={branding} navPages={navPages} />

                <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-8">
                    <div className="grid gap-6">
                        <section className="rounded-lg border border-neutral-200 bg-white p-4 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900">
                            <Button asChild variant="outline" size="sm">
                                <Link href={route('coaches.index')} prefetch>
                                    <ArrowLeft />
                                    Coaches
                                </Link>
                            </Button>

                            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start">
                                {coach.profile_photo_url ? (
                                    <img
                                        src={coach.profile_photo_url}
                                        alt={coach.display_name}
                                        className="size-24 shrink-0 rounded-full object-cover ring-4 ring-white sm:size-32 dark:ring-neutral-900"
                                    />
                                ) : (
                                    <div className="grid size-24 shrink-0 place-items-center rounded-full bg-neutral-100 ring-4 ring-white sm:size-32 dark:bg-neutral-800 dark:ring-neutral-900">
                                        <UserRound className="size-10 text-neutral-400" />
                                    </div>
                                )}

                                <div className="min-w-0">
                                    <div className="flex flex-wrap gap-2">
                                        {coach.sports.map((sport) => (
                                            <Badge key={sport.id} variant="secondary">
                                                <Dumbbell className="size-3" />
                                                {sport.name}
                                            </Badge>
                                        ))}
                                    </div>
                                    <h1 className="mt-3 text-2xl font-semibold tracking-normal sm:text-3xl lg:text-4xl">{coach.display_name}</h1>
                                    <p className="mt-3 max-w-3xl text-base leading-7 text-neutral-700 sm:text-lg sm:leading-8 dark:text-neutral-200">{coach.headline}</p>
                                </div>
                            </div>

                            <div className="mt-6 flex flex-wrap gap-4 text-sm text-neutral-600 dark:text-neutral-300">
                                {reviewSummary.count > 0 && (
                                    <span className="inline-flex items-center gap-2">
                                        <Star className="size-4 fill-amber-400 text-amber-400" />
                                        {reviewSummary.average} average from {reviewSummary.count} review{reviewSummary.count === 1 ? '' : 's'}
                                    </span>
                                )}
                                {coach.location && (
                                    <span className="inline-flex items-center gap-2">
                                        <MapPin className="size-4" />
                                        {coach.location}
                                    </span>
                                )}
                                {coach.years_experience !== null && coach.years_experience !== undefined && (
                                    <span className="inline-flex items-center gap-2">
                                        <CalendarDays className="size-4" />
                                        {coach.years_experience} years experience
                                    </span>
                                )}
                                {coach.accepts_online_sessions && (
                                    <span className="inline-flex items-center gap-2">
                                        <Monitor className="size-4" />
                                        Online sessions
                                    </span>
                                )}
                            </div>
                            <div className="mt-8 grid gap-4 text-base leading-8 text-neutral-700 dark:text-neutral-300">
                                {coach.bio
                                    ?.split('\n')
                                    .filter(Boolean)
                                    .map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                            </div>
                        </section>

                        <section className="rounded-lg border border-neutral-200 bg-white p-4 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                                <div>
                                    <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                                        <Star className="size-4 fill-amber-400 text-amber-400" />
                                        Verified reviews
                                    </div>
                                    <h2 className="mt-1 text-xl font-semibold tracking-normal sm:text-2xl">What students say</h2>
                                </div>
                                {reviewSummary.count > 0 && <Badge variant="secondary">{reviewSummary.average} / 5 average</Badge>}
                            </div>

                            <div className="mt-5 grid gap-4">
                                {coach.reviews.length === 0 && <p className="text-sm leading-6 text-neutral-600 dark:text-neutral-300">No approved reviews have been published yet.</p>}
                                {coach.reviews.map((review) => (
                                    <article key={review.id} className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
                                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                            <div>
                                                <div className="flex items-center gap-1 text-amber-500">{Array.from({ length: review.rating }).map((_, index) => <Star key={index} className="size-4 fill-current" />)}</div>
                                                <h3 className="mt-2 font-semibold">{review.title || 'Verified review'}</h3>
                                            </div>
                                            <p className="text-sm text-neutral-500 dark:text-neutral-400">{formatDate(review.submitted_at)}</p>
                                        </div>
                                        <p className="mt-3 text-sm leading-6 text-neutral-700 dark:text-neutral-300">{review.body}</p>
                                        <p className="mt-3 text-sm font-medium">{review.reviewer_name}</p>
                                        {review.coach_service && <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{review.coach_service.name}</p>}
                                        {review.coach_reply && (
                                            <div className="mt-4 rounded-lg bg-neutral-100 p-4 text-sm leading-6 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                                                <p className="font-medium text-neutral-950 dark:text-neutral-50">Reply from {coach.display_name}</p>
                                                <p className="mt-1">{review.coach_reply}</p>
                                            </div>
                                        )}
                                    </article>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* On mobile the booking/contact panel and other practical details
                        appear before the bio and reviews, since that's the primary
                        reason a visitor lands here; at lg+ it sits in its own column. */}
                    <aside className="order-first flex flex-col gap-4 lg:order-none">
                        {acceptsBookings ? (
                            <section className="rounded-lg border border-neutral-200 bg-white p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-900">
                                <h2 className="text-xl font-semibold tracking-normal">Request a Booking</h2>
                                <form className="mt-4 grid gap-4" onSubmit={submit}>
                                <div className="grid gap-2">
                                    <Label>Service</Label>
                                    <select
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring h-10 rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                        value={data.coach_service_id}
                                        onChange={(event) => chooseService(event.target.value)}
                                        disabled={processing || coach.services.length === 0}
                                    >
                                        {coach.services.map((service) => (
                                            <option key={service.id} value={service.id}>
                                                {service.name} - {service.duration_minutes} min
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.coach_service_id} />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Date</Label>
                                    <select
                                        className="border-input bg-background h-10 rounded-md border px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                                        value={selectedDate}
                                        onChange={(event) => chooseDate(event.target.value)}
                                        disabled={processing || loadingSlots || days.length === 0}
                                    >
                                        <option value="">{loadingSlots ? 'Loading available dates…' : 'Select a date'}</option>
                                        {days.map((day) => (
                                            <option key={day.date} value={day.date}>
                                                {day.label}
                                            </option>
                                        ))}
                                    </select>
                                    {!loadingSlots && days.length === 0 && (
                                        <p className="text-sm text-neutral-500">This coach has no open slots at the moment.</p>
                                    )}
                                </div>
                                <div className="grid gap-2">
                                    <Label>Time</Label>
                                    <select
                                        className="border-input bg-background h-10 rounded-md border px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                                        value={data.starts_at}
                                        onChange={(event) => setData('starts_at', event.target.value)}
                                        disabled={processing || !selectedDate}
                                    >
                                        <option value="">{selectedDate ? 'Select a time' : 'Pick a date first'}</option>
                                        {slotsForDate.map((slot) => (
                                            <option key={slot.value} value={slot.value}>
                                                {slot.label}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.starts_at} />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Name</Label>
                                    <Input value={data.guest_name} onChange={(event) => setData('guest_name', event.target.value)} disabled={processing} />
                                    <InputError message={errors.guest_name} />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Email</Label>
                                    <Input type="email" value={data.guest_email} onChange={(event) => setData('guest_email', event.target.value)} disabled={processing} />
                                    <InputError message={errors.guest_email} />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Phone</Label>
                                    <Input value={data.guest_phone} onChange={(event) => setData('guest_phone', event.target.value)} disabled={processing} />
                                    <InputError message={errors.guest_phone} />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Notes</Label>
                                    <textarea
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-24 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                        value={data.notes}
                                        onChange={(event) => setData('notes', event.target.value)}
                                        disabled={processing}
                                    />
                                    <InputError message={errors.notes} />
                                </div>
                                <Button type="submit" disabled={processing || coach.services.length === 0 || !data.starts_at}>
                                    <Send />
                                    Send request
                                </Button>
                                </form>
                            </section>
                        ) : (
                            <ContactPanel slug={coach.slug} channels={contactChannels} />
                        )}

                        {acceptsBookings && (
                            <section className="rounded-lg border border-neutral-200 bg-white p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-900">
                                <h2 className="text-xl font-semibold tracking-normal">Availability</h2>
                                <div className="mt-4 grid gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                                    {coach.availability.length > 0 ? (
                                        coach.availability.map((availability) => (
                                            <div key={availability.id} className="flex items-center justify-between gap-3 rounded-md border border-neutral-200 px-3 py-2 dark:border-neutral-800">
                                                <span>{weekdayName(availability.weekday)}</span>
                                                <span className="font-medium text-neutral-950 dark:text-neutral-50">
                                                    {formatTime(availability.starts_at)} - {formatTime(availability.ends_at)}
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <p>No public availability has been added yet.</p>
                                    )}
                                </div>
                            </section>
                        )}

                        <section className="rounded-lg border border-neutral-200 bg-white p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-900">
                            <h2 className="text-xl font-semibold tracking-normal">Services</h2>
                            <div className="mt-4 grid gap-3">
                                {coach.services.map((service) => (
                                    <div key={service.id} className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="font-semibold">{service.name}</h3>
                                                {service.description && <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{service.description}</p>}
                                            </div>
                                            <Badge variant="secondary">
                                                <BadgeDollarSign className="size-3" />
                                                {formatMoney(service.price)}
                                            </Badge>
                                        </div>
                                        <p className="mt-3 inline-flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                                            <Clock className="size-4" />
                                            {service.duration_minutes} minutes
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="rounded-lg border border-neutral-200 bg-white p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-900">
                            <h2 className="text-xl font-semibold tracking-normal">Contact</h2>
                            <div className="mt-4 grid gap-3 text-sm text-neutral-600 dark:text-neutral-300">{coach.location && <p>{coach.location}</p>}</div>
                        </section>
                    </aside>
                </main>

                <SiteFooter branding={branding} navPages={navPages} />
            </div>
        </>
    );
}

function contactHref(channel: string, value: string) {
    if (channel === 'phone') {
        return `tel:${value.replace(/[^\d+]/g, '')}`;
    }

    if (channel === 'whatsapp') {
        return `https://wa.me/${value.replace(/[^\d]/g, '')}`;
    }

    if (channel === 'messenger') {
        if (value.startsWith('http')) {
            return value;
        }

        // Accept "m.me/name", "@name", or a bare username.
        const handle = value.replace(/^(https?:\/\/)?(www\.)?m\.me\//i, '').replace(/^@/, '');

        return `https://m.me/${handle}`;
    }

    return value;
}

/**
 * Contact details stay hidden until the visitor asks for them, which gives the
 * coach a meaningful "someone wanted to reach me" number instead of raw views.
 */
function ContactPanel({ slug, channels }: { slug: string; channels: ContactChannel[] }) {
    const [revealed, setRevealed] = useState(false);

    const reveal = () => {
        setRevealed(true);
        fetch(route('coaches.contact', slug), {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'X-CSRF-TOKEN': document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '',
            },
        }).catch(() => undefined);
    };

    return (
        <section className="rounded-lg border border-neutral-200 bg-white p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-900">
            <h2 className="text-xl font-semibold tracking-normal">Contact this coach</h2>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
                This coach arranges sessions directly. Reach out and mention you found them here.
            </p>

            {channels.length === 0 ? (
                <p className="mt-4 text-sm text-neutral-500">No contact details have been published yet.</p>
            ) : revealed ? (
                <div className="mt-4 grid gap-2">
                    {channels.map((channel, index) => (
                        <a
                            key={`${channel.type}-${index}`}
                            href={contactHref(channel.type, channel.value)}
                            target={channel.type === 'phone' ? undefined : '_blank'}
                            rel="noreferrer noopener"
                            className="flex items-center justify-between gap-3 rounded-md border border-neutral-200 px-3 py-2 text-sm hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-800"
                        >
                            <span className="inline-flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
                                {channel.type === 'phone' ? (
                                    <Phone className="size-4" />
                                ) : channel.type === 'website' ? (
                                    <Globe className="size-4" />
                                ) : (
                                    <MessageCircle className="size-4" />
                                )}
                                {channel.label}
                            </span>
                            <span className="truncate font-medium">{channel.value}</span>
                        </a>
                    ))}
                </div>
            ) : (
                <Button type="button" className="mt-4 w-full" onClick={reveal}>
                    <MessageCircle />
                    Show contact details
                </Button>
            )}
        </section>
    );
}

function weekdayName(weekday: number) {
    return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][weekday] ?? 'Day';
}

function formatTime(value: string) {
    const [hour, minute] = value.split(':');

    return new Intl.DateTimeFormat(undefined, {
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(2000, 0, 1, Number(hour), Number(minute)));
}

function formatDate(value?: string | null) {
    if (!value) {
        return 'Not set';
    }

    return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date(value));
}
