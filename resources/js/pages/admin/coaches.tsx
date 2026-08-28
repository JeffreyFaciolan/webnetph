import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CalendarCheck2, Dumbbell, Eye, Search, Settings2, ShieldCheck, UserCheck, Users } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Coaches', href: route('admin.coaches.index') },
];

type CoachUser = {
    id: number;
    name: string;
    email: string;
    status: string;
    email_verified_at?: string | null;
    created_at?: string | null;
};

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
    is_active: boolean;
};

type ManagedCoach = {
    id: number;
    user_id: number;
    slug?: string | null;
    display_name: string;
    headline?: string | null;
    location?: string | null;
    status: string;
    trial_started_at?: string | null;
    trial_ends_at?: string | null;
    published_at?: string | null;
    created_at?: string | null;
    user: CoachUser;
    sports: Sport[];
    services: Service[];
    sports_count: number;
    active_services_count: number;
    bookings_count: number;
    pending_bookings_count: number;
    confirmed_bookings_count: number;
    completed_bookings_count: number;
};

type CoachesProps = {
    summary: {
        totalCoaches: number;
        activeCoaches: number;
        suspendedCoaches: number;
        publishedProfiles: number;
        draftProfiles: number;
        pendingBookings: number;
        activeServices: number;
    };
    coaches: ManagedCoach[];
    userStatuses: string[];
    profileStatuses: string[];
};

function AdminCoaches({ summary, coaches, userStatuses, profileStatuses }: CoachesProps) {
    const { flash } = usePage<SharedData>().props;
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('all');

    const filteredCoaches = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        return coaches.filter((coach) => {
            const matchesQuery =
                normalizedQuery === '' ||
                [coach.display_name, coach.headline, coach.location, coach.user?.name, coach.user?.email, coach.slug]
                    .filter(Boolean)
                    .some((value) => String(value).toLowerCase().includes(normalizedQuery));
            const matchesStatus = status === 'all' || coach.status === status || coach.user?.status === status;

            return matchesQuery && matchesStatus;
        });
    }, [coaches, query, status]);

    return (
        <>
            <Head title="Manage Coaches" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <Dumbbell className="size-4" />
                        Super admin controls
                    </div>
                    <div className="mt-1 flex flex-col justify-between gap-3 md:flex-row md:items-end">
                        <div>
                            <h1 className="text-foreground text-2xl font-semibold tracking-normal">Coach Management</h1>
                            <p className="text-muted-foreground mt-2 max-w-3xl text-sm leading-6">
                                Review coach readiness, bookings, services, account status, and publication state from one table.
                            </p>
                        </div>
                        <Button asChild size="sm">
                            <Link href={route('coaches.index')} prefetch>
                                <Eye />
                                Public directory
                            </Link>
                        </Button>
                    </div>
                    {flash?.success && (
                        <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                            {flash.success}
                        </p>
                    )}
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <SummaryCard label="Coach accounts" value={summary.totalCoaches} note={`${summary.activeCoaches} active`} icon={Users} />
                    <SummaryCard
                        label="Published profiles"
                        value={summary.publishedProfiles}
                        note={`${summary.draftProfiles} drafts`}
                        icon={UserCheck}
                    />
                    <SummaryCard label="Pending bookings" value={summary.pendingBookings} note="Need coach response" icon={CalendarCheck2} />
                    <SummaryCard
                        label="Active services"
                        value={summary.activeServices}
                        note={`${summary.suspendedCoaches} suspended coaches`}
                        icon={ShieldCheck}
                    />
                </div>

                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border">
                    <div className="grid gap-3 border-b p-4 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-center">
                        <div className="relative">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                            <Input
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Search coach, email, location, slug"
                                className="pl-9"
                            />
                        </div>
                        <select
                            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                            value={status}
                            onChange={(event) => setStatus(event.target.value)}
                        >
                            <option value="all">All statuses</option>
                            {profileStatuses.map((status) => (
                                <option key={`profile-${status}`} value={status}>
                                    Profile: {status}
                                </option>
                            ))}
                            {userStatuses.map((status) => (
                                <option key={`user-${status}`} value={status}>
                                    Account: {status}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[980px] text-sm">
                            <thead className="bg-muted/60 text-muted-foreground">
                                <tr className="border-b text-left">
                                    <th className="px-4 py-3 font-medium">Coach</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Readiness</th>
                                    <th className="px-4 py-3 font-medium">Bookings</th>
                                    <th className="px-4 py-3 font-medium">Trial</th>
                                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCoaches.length === 0 && (
                                    <tr>
                                        <td className="text-muted-foreground px-4 py-8 text-center" colSpan={6}>
                                            No coaches match those filters.
                                        </td>
                                    </tr>
                                )}
                                {filteredCoaches.map((coach) => (
                                    <tr key={coach.id} className="border-b last:border-b-0">
                                        <td className="px-4 py-3 align-top">
                                            <div className="min-w-0">
                                                <p className="text-foreground font-medium">{coach.display_name}</p>
                                                <p className="text-muted-foreground mt-1 max-w-72 truncate">{coach.user.email}</p>
                                                <p className="text-muted-foreground mt-1 max-w-72 truncate text-xs">
                                                    {coach.headline ?? 'No headline yet'}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <div className="flex flex-col items-start gap-2">
                                                <Badge variant={coach.user.status === 'active' ? 'secondary' : 'destructive'} className="capitalize">
                                                    {coach.user.status}
                                                </Badge>
                                                <Badge variant={coach.status === 'published' ? 'secondary' : 'outline'} className="capitalize">
                                                    {coach.status}
                                                </Badge>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <div className="grid gap-1 text-xs">
                                                <span>{coach.sports_count} sports</span>
                                                <span>{coach.active_services_count} active services</span>
                                                <span>{coach.user.email_verified_at ? 'Email verified' : 'Email unverified'}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <div className="grid gap-1 text-xs">
                                                <span>{coach.bookings_count} total</span>
                                                <span>{coach.pending_bookings_count} pending</span>
                                                <span>{coach.confirmed_bookings_count} confirmed</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <p>{formatDate(coach.trial_ends_at)}</p>
                                            <p className="text-muted-foreground mt-1 text-xs">Published {formatDate(coach.published_at)}</p>
                                        </td>
                                        <td className="px-4 py-3 text-right align-top">
                                            <div className="flex justify-end gap-2">
                                                {coach.slug && (
                                                    <Button asChild variant="outline" size="sm">
                                                        <Link href={route('coaches.show', coach.slug)} prefetch>
                                                            View
                                                        </Link>
                                                    </Button>
                                                )}
                                                <ManageCoachDialog coach={coach} userStatuses={userStatuses} profileStatuses={profileStatuses} />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </>
    );
}

AdminCoaches.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default AdminCoaches;

function ManageCoachDialog({ coach, userStatuses, profileStatuses }: { coach: ManagedCoach; userStatuses: string[]; profileStatuses: string[] }) {
    const { data, setData, put, processing, errors } = useForm({
        user_status: coach.user.status,
        profile_status: coach.status,
        trial_ends_at: coach.trial_ends_at?.slice(0, 10) ?? '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        put(route('admin.coaches.update', coach.id), { preserveScroll: true });
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button type="button" size="sm">
                    <Settings2 />
                    Manage
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{coach.display_name}</DialogTitle>
                    <DialogDescription>{coach.user.email}</DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 md:grid-cols-2">
                    <section className="rounded-lg border p-4">
                        <h3 className="font-medium">Profile Details</h3>
                        <dl className="mt-3 grid gap-2 text-sm">
                            <Detail label="Location" value={coach.location || 'Not set'} />
                            <Detail label="Slug" value={coach.slug || 'Not set'} />
                            <Detail label="Sports" value={coach.sports.map((sport) => sport.name).join(', ') || 'None'} />
                            <Detail label="Active services" value={String(coach.active_services_count)} />
                            <Detail label="Bookings" value={`${coach.bookings_count} total, ${coach.completed_bookings_count} completed`} />
                        </dl>
                    </section>

                    <section className="rounded-lg border p-4">
                        <h3 className="font-medium">Services</h3>
                        <div className="mt-3 grid gap-2 text-sm">
                            {coach.services.length === 0 && <p className="text-muted-foreground">No services yet.</p>}
                            {coach.services.slice(0, 4).map((service) => (
                                <div key={service.id} className="bg-muted flex items-center justify-between gap-3 rounded-md px-3 py-2">
                                    <span className="truncate">{service.name}</span>
                                    <Badge variant={service.is_active ? 'secondary' : 'outline'}>{service.duration_minutes} min</Badge>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <form onSubmit={submit} className="grid gap-4 rounded-lg border p-4 md:grid-cols-3">
                    <Field label="Account status" error={errors.user_status}>
                        <select
                            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                            value={data.user_status}
                            onChange={(event) => setData('user_status', event.target.value)}
                            disabled={processing}
                        >
                            {userStatuses.map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label="Profile status" error={errors.profile_status}>
                        <select
                            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                            value={data.profile_status}
                            onChange={(event) => setData('profile_status', event.target.value)}
                            disabled={processing}
                        >
                            {profileStatuses.map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label="Trial ends" error={errors.trial_ends_at}>
                        <Input
                            type="date"
                            value={data.trial_ends_at}
                            onChange={(event) => setData('trial_ends_at', event.target.value)}
                            disabled={processing}
                        />
                    </Field>
                    <DialogFooter className="md:col-span-3">
                        <Button type="submit" disabled={processing}>
                            Save coach
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function SummaryCard({ label, value, note, icon: Icon }: { label: string; value: number; note: string; icon: typeof Users }) {
    return (
        <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
            <div className="flex items-center justify-between gap-3">
                <p className="text-muted-foreground text-sm">{label}</p>
                <Icon className="text-muted-foreground size-4" />
            </div>
            <p className="text-foreground mt-3 text-3xl font-semibold tracking-normal">{value}</p>
            <p className="text-muted-foreground mt-1 text-xs">{note}</p>
        </div>
    );
}

function Detail({ label, value }: { label: string; value: string }) {
    return (
        <div className="grid gap-1">
            <dt className="text-muted-foreground text-xs uppercase">{label}</dt>
            <dd className="text-foreground break-words">{value}</dd>
        </div>
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <div className="grid gap-2">
            <Label>{label}</Label>
            {children}
            <InputError message={error} />
        </div>
    );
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
