import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PaginatedData, type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { CalendarCheck2, CheckCircle2, Clock, Filter, XCircle } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: route('dashboard'),
    },
    {
        title: 'Bookings',
        href: route('coach.bookings.index'),
    },
];

type Booking = {
    id: number;
    guest_name: string;
    guest_email: string;
    guest_phone?: string | null;
    starts_at: string;
    ends_at: string;
    status: string;
    notes?: string | null;
    coach_service?: {
        id: number;
        name: string;
        duration_minutes: number;
        price: string;
    } | null;
};

type StatusOption = {
    value: string;
    label: string;
};

type BookingsProps = {
    bookings: PaginatedData<Booking>;
    filters: {
        status: string;
    };
    statusOptions: StatusOption[];
    actionStatuses: string[];
};

function CoachBookingsIndex({ bookings, filters, statusOptions }: BookingsProps) {
    const { flash } = usePage<SharedData>().props;

    const updateStatus = (booking: Booking, status: string) => {
        router.put(route('coach.bookings.status.update', booking.id), { status }, { preserveScroll: true });
    };

    const filterByStatus = (status: string) => {
        router.get(route('coach.bookings.index'), status ? { status } : {}, { preserveState: true, preserveScroll: true });
    };

    return (
        <>
            <Head title="Coach Bookings" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {flash?.success && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                        {flash.success}
                    </div>
                )}

                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                        <div>
                            <div className="text-muted-foreground flex items-center gap-2 text-sm">
                                <CalendarCheck2 className="size-4" />
                                Coach booking queue
                            </div>
                            <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">Bookings</h1>
                            <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
                                Review guest requests and move each session through confirmation, completion, or cancellation.
                            </p>
                        </div>
                        <label className="grid gap-2 text-sm">
                            <span className="text-muted-foreground flex items-center gap-2">
                                <Filter className="size-4" />
                                Status
                            </span>
                            <select
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring h-10 rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                value={filters.status}
                                onChange={(event) => filterByStatus(event.target.value)}
                            >
                                <option value="">All</option>
                                {statusOptions.map((status) => (
                                    <option key={status.value} value={status.value}>
                                        {status.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                </div>

                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border">
                    <div className="divide-border grid gap-0 divide-y">
                        {bookings.data.length === 0 && <p className="text-muted-foreground p-4 text-sm">No bookings found.</p>}
                        {bookings.data.map((booking) => (
                            <div key={booking.id} className="grid gap-4 p-4 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-center">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-base font-semibold">{booking.coach_service?.name ?? 'Coaching session'}</h2>
                                        <Badge variant="secondary" className="capitalize">
                                            {booking.status.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                    <div className="text-muted-foreground mt-2 flex flex-wrap gap-4 text-sm">
                                        <span className="inline-flex items-center gap-2">
                                            <Clock className="size-4" />
                                            {formatDateTime(booking.starts_at)}
                                        </span>
                                        <span>{booking.guest_name}</span>
                                        <span>{booking.guest_email}</span>
                                        {booking.guest_phone && <span>{booking.guest_phone}</span>}
                                    </div>
                                    {booking.notes && <p className="text-muted-foreground mt-3 text-sm leading-6">{booking.notes}</p>}
                                </div>
                                <div className="flex flex-wrap gap-2 xl:justify-end">
                                    {booking.status === 'pending' && (
                                        <>
                                            <Button type="button" size="sm" onClick={() => updateStatus(booking, 'confirmed')}>
                                                <CheckCircle2 />
                                                Confirm
                                            </Button>
                                            <Button type="button" size="sm" variant="outline" onClick={() => updateStatus(booking, 'declined')}>
                                                <XCircle />
                                                Decline
                                            </Button>
                                        </>
                                    )}
                                    {booking.status === 'confirmed' && (
                                        <>
                                            <Button type="button" size="sm" onClick={() => updateStatus(booking, 'completed')}>
                                                <CheckCircle2 />
                                                Complete
                                            </Button>
                                            <Button type="button" size="sm" variant="outline" onClick={() => updateStatus(booking, 'no_show')}>
                                                No show
                                            </Button>
                                            <Button type="button" size="sm" variant="destructive" onClick={() => updateStatus(booking, 'cancelled')}>
                                                <XCircle />
                                                Cancel
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </>
    );
}

CoachBookingsIndex.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default CoachBookingsIndex;

function formatDateTime(value: string) {
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}
