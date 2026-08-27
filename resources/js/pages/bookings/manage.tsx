import { SiteFooter, SiteHeader } from '@/components/public/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { type ContentPage, type SiteBranding, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { CalendarDays, CheckCircle2, Clock, MapPin, XCircle } from 'lucide-react';

type Booking = {
    id: number;
    public_token: string;
    guest_name: string;
    guest_email: string;
    guest_phone?: string | null;
    starts_at: string;
    ends_at: string;
    status: string;
    notes?: string | null;
    coach_profile: {
        id: number;
        slug: string;
        display_name: string;
        location?: string | null;
        phone?: string | null;
    };
    coach_service?: {
        id: number;
        name: string;
        duration_minutes: number;
        price: string;
    } | null;
};

type ManageProps = {
    branding: SiteBranding;
    navPages: ContentPage[];
    booking: Booking;
};

export default function BookingManage({ branding, navPages, booking }: ManageProps) {
    const { flash } = usePage<SharedData>().props;
    const canCancel = ['pending', 'confirmed'].includes(booking.status);

    const cancel = () => {
        router.put(route('bookings.manage.cancel', booking.public_token), {}, { preserveScroll: true });
    };

    return (
        <>
            <Head title="Manage Booking">
                {branding.favicon_url && <link rel="icon" href={branding.favicon_url} />}
            </Head>
            <div className="min-h-screen bg-neutral-50 text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
                <SiteHeader branding={branding} navPages={navPages} />

                <main className="mx-auto grid w-full max-w-4xl gap-4 px-4 py-8 sm:px-6 lg:px-8">
                    {flash?.success && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">{flash.success}</div>}

                    <section className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                            <div>
                                <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                                    <CheckCircle2 className="size-4" />
                                    Booking request
                                </div>
                                <h1 className="mt-2 text-3xl font-semibold tracking-normal">{booking.coach_service?.name ?? 'Coaching session'}</h1>
                                <p className="mt-2 text-neutral-600 dark:text-neutral-300">with {booking.coach_profile.display_name}</p>
                            </div>
                            <Badge variant="secondary" className="w-fit capitalize">
                                {booking.status.replace('_', ' ')}
                            </Badge>
                        </div>

                        <div className="mt-6 grid gap-3 text-sm text-neutral-700 dark:text-neutral-300 sm:grid-cols-2">
                            <Info icon={<CalendarDays className="size-4" />} label="Starts" value={formatDateTime(booking.starts_at)} />
                            <Info icon={<Clock className="size-4" />} label="Ends" value={formatDateTime(booking.ends_at)} />
                            {booking.coach_profile.location && <Info icon={<MapPin className="size-4" />} label="Location" value={booking.coach_profile.location} />}
                            <Info icon={<CheckCircle2 className="size-4" />} label="Guest" value={`${booking.guest_name} (${booking.guest_email})`} />
                        </div>

                        {booking.notes && <p className="mt-6 rounded-lg border border-neutral-200 p-4 text-sm leading-6 text-neutral-700 dark:border-neutral-800 dark:text-neutral-300">{booking.notes}</p>}

                        <div className="mt-6 flex flex-wrap gap-2">
                            <Button asChild variant="outline">
                                <Link href={route('coaches.show', booking.coach_profile.slug)} prefetch>
                                    Coach profile
                                </Link>
                            </Button>
                            {canCancel && (
                                <Button type="button" variant="destructive" onClick={cancel}>
                                    <XCircle />
                                    Cancel booking
                                </Button>
                            )}
                        </div>
                    </section>
                </main>

                <SiteFooter branding={branding} navPages={navPages} />
            </div>
        </>
    );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
    return (
        <div className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
            <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                {icon}
                <span>{label}</span>
            </div>
            <div className="mt-2 font-medium text-neutral-950 dark:text-neutral-50">{value}</div>
        </div>
    );
}

function formatDateTime(value: string) {
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}