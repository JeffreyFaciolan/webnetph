import { ProfileReachChart } from '@/components/dashboard/profile-reach-chart';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    Activity,
    BadgeDollarSign,
    CalendarCheck2,
    ClipboardList,
    Dumbbell,
    Eye,
    FileEdit,
    FileText,
    LayoutDashboard,
    LucideIcon,
    MessageCircle,
    Palette,
    Settings,
    ShieldCheck,
    Star,
    TrendingUp,
    UserCheck,
    Users,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: route('dashboard'),
    },
];

type CoachProfileSummary = {
    id: number;
    display_name: string;
    headline?: string | null;
    status: string;
    trial_started_at?: string | null;
    trial_ends_at?: string | null;
    published_at?: string | null;
};

type CoachDashboardStats = {
    bookings: {
        total: number;
        pending: number;
        confirmed: number;
        completed: number;
        cancelled: number;
        upcoming: number;
    };
    services: {
        active: number;
        total: number;
    };
    reviews: {
        average: number;
        count: number;
    };
};

type RecentBooking = {
    id: number;
    guest_name: string;
    guest_email: string;
    starts_at: string;
    status: string;
    created_at: string;
    coach?: {
        display_name: string;
        slug?: string | null;
    } | null;
    service?: {
        name: string;
        duration_minutes: number;
        price: string;
    } | null;
};

type RecentCoach = {
    id: number;
    display_name: string;
    headline?: string | null;
    slug?: string | null;
    status: string;
    published_at?: string | null;
    trial_ends_at?: string | null;
    created_at: string;
    bookings_count: number;
    active_services_count: number;
    user?: {
        name: string;
        email: string;
        status: string;
    } | null;
};

type DashboardAction = {
    label: string;
    route: string;
};

type SuperAdminDashboard = {
    summary: {
        totalUsers: number;
        activeUsers: number;
        suspendedUsers: number;
        adminUsers: number;
        totalCoaches: number;
        activeCoaches: number;
        publishedProfiles: number;
        draftProfiles: number;
        sports: number;
        activeServices: number;
    };
    bookings: {
        total: number;
        pending: number;
        confirmed: number;
        completed: number;
        cancelled: number;
        declined: number;
        upcomingActive: number;
    };
    content: {
        publishedPages: number;
        draftPages: number;
    };
    recentBookings: RecentBooking[];
    recentCoaches: RecentCoach[];
    actions: DashboardAction[];
};

type ProfileReach = {
    views: number;
    contacts: number;
    days: { date: string; views: number; contacts: number }[];
};

type DashboardProps = {
    profile?: CoachProfileSummary | null;
    reach?: ProfileReach | null;
    coachStats?: CoachDashboardStats | null;
    role: string;
    status: string;
    isAdmin: boolean;
    isCoach: boolean;
    superAdmin?: SuperAdminDashboard | null;
};

function Dashboard({ profile, reach, coachStats, role, status, isAdmin, isCoach, superAdmin }: DashboardProps) {
    return (
        <>
            <Head title={isAdmin ? 'Super Admin Dashboard' : 'Dashboard'} />
            {isAdmin && superAdmin ? (
                <SuperAdminDashboardView role={role} status={status} dashboard={superAdmin} />
            ) : (
                <CoachDashboard
                    coachStats={coachStats}
                    profile={profile}
                    reach={reach}
                    role={role}
                    status={status}
                    isAdmin={isAdmin}
                    isCoach={isCoach}
                />
            )}
        </>
    );
}

// A persistent layout: Inertia keeps AppLayout (and the coach tab bar / admin
// sidebar it renders) mounted across page visits instead of remounting it on
// every navigation, so switching tabs doesn't flicker like a full reload.
Dashboard.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default Dashboard;

function SuperAdminDashboardView({ role, status, dashboard }: { role: string; status: string; dashboard: SuperAdminDashboard }) {
    return (
        <div className="flex h-full flex-1 flex-col gap-4 p-4">
            <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border flex flex-col justify-between gap-3 rounded-lg border p-4 md:flex-row md:items-center">
                <div>
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <ShieldCheck className="size-4" />
                        Super admin operations
                    </div>
                    <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">Sports Coach Platform Control Center</h1>
                    <p className="text-muted-foreground mt-2 max-w-3xl text-sm leading-6">
                        Monitor coach onboarding, public content, bookings, and account access from one workspace.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="capitalize">
                        {role}
                    </Badge>
                    <Badge variant="outline" className="capitalize">
                        {status}
                    </Badge>
                    <Button asChild size="sm">
                        <Link href={route('admin.users.index')} prefetch>
                            <Users />
                            Users
                        </Link>
                    </Button>
                </div>
            </div>

            <div className="grid auto-rows-min gap-4 md:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total users" value={dashboard.summary.totalUsers} icon={Users} note={`${dashboard.summary.activeUsers} active`} />
                <StatCard
                    label="Coach accounts"
                    value={dashboard.summary.totalCoaches}
                    icon={Dumbbell}
                    note={`${dashboard.summary.activeCoaches} active`}
                />
                <StatCard
                    label="Published profiles"
                    value={dashboard.summary.publishedProfiles}
                    icon={UserCheck}
                    note={`${dashboard.summary.draftProfiles} drafts`}
                />
                <StatCard
                    label="Upcoming requests"
                    value={dashboard.bookings.upcomingActive}
                    icon={CalendarCheck2}
                    note={`${dashboard.bookings.pending} pending`}
                />
            </div>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold">Booking Pipeline</h2>
                            <p className="text-muted-foreground mt-1 text-sm">Current booking status distribution.</p>
                        </div>
                        <Badge variant="outline">{dashboard.bookings.total} total</Badge>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <PipelineItem label="Pending" value={dashboard.bookings.pending} tone="amber" />
                        <PipelineItem label="Confirmed" value={dashboard.bookings.confirmed} tone="emerald" />
                        <PipelineItem label="Completed" value={dashboard.bookings.completed} tone="neutral" />
                        <PipelineItem label="Cancelled" value={dashboard.bookings.cancelled} tone="red" />
                        <PipelineItem label="Declined" value={dashboard.bookings.declined} tone="neutral" />
                        <PipelineItem label="Upcoming active" value={dashboard.bookings.upcomingActive} tone="blue" />
                    </div>
                </section>

                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <h2 className="text-base font-semibold">Quick Actions</h2>
                    <div className="mt-4 grid gap-2">
                        {dashboard.actions.map((action) => (
                            <Button key={action.route} asChild variant="outline" className="justify-start">
                                <Link href={route(action.route)} prefetch>
                                    {actionIcon(action.route)}
                                    {action.label}
                                </Link>
                            </Button>
                        ))}
                    </div>
                </section>
            </div>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold">Recent Booking Requests</h2>
                            <p className="text-muted-foreground mt-1 text-sm">Latest guests entering the booking workflow.</p>
                        </div>
                        <Badge variant="outline">Latest {dashboard.recentBookings.length}</Badge>
                    </div>
                    <div className="mt-4 grid gap-3">
                        {dashboard.recentBookings.length === 0 && (
                            <p className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm">No booking requests yet.</p>
                        )}
                        {dashboard.recentBookings.map((booking) => (
                            <div
                                key={booking.id}
                                className="border-border grid gap-3 rounded-lg border p-3 md:grid-cols-[minmax(0,1fr)_180px] md:items-center"
                            >
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="truncate font-medium">{booking.guest_name}</p>
                                        <Badge variant="secondary" className="capitalize">
                                            {booking.status.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                    <p className="text-muted-foreground mt-1 truncate text-sm">
                                        {booking.service?.name ?? 'Coaching session'} with {booking.coach?.display_name ?? 'coach'}
                                    </p>
                                    <p className="text-muted-foreground mt-1 truncate text-xs">{booking.guest_email}</p>
                                </div>
                                <div className="text-muted-foreground text-sm md:text-right">
                                    <p>{formatDateTime(booking.starts_at)}</p>
                                    <p className="mt-1 text-xs">Requested {formatDate(booking.created_at)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <h2 className="text-base font-semibold">Platform Health</h2>
                    <div className="mt-4 grid gap-3">
                        <HealthRow label="Admin users" value={dashboard.summary.adminUsers} icon={ShieldCheck} />
                        <HealthRow label="Suspended users" value={dashboard.summary.suspendedUsers} icon={Activity} />
                        <HealthRow label="Sports catalog" value={dashboard.summary.sports} icon={Dumbbell} />
                        <HealthRow label="Active services" value={dashboard.summary.activeServices} icon={BadgeDollarSign} />
                        <HealthRow label="Published pages" value={dashboard.content.publishedPages} icon={FileText} />
                        <HealthRow label="Draft pages" value={dashboard.content.draftPages} icon={FileEdit} />
                    </div>
                </section>
            </div>

            <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-semibold">Newest Coach Profiles</h2>
                        <p className="text-muted-foreground mt-1 text-sm">Recently created coach profiles and readiness signals.</p>
                    </div>
                    <Badge variant="outline">{dashboard.recentCoaches.length} profiles</Badge>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {dashboard.recentCoaches.length === 0 && (
                        <p className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm md:col-span-2 xl:col-span-3">
                            No coach profiles yet.
                        </p>
                    )}
                    {dashboard.recentCoaches.map((coach) => (
                        <div key={coach.id} className="border-border rounded-lg border p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="truncate font-medium">{coach.display_name}</p>
                                    <p className="text-muted-foreground mt-1 truncate text-sm">{coach.user?.email ?? 'No user email'}</p>
                                </div>
                                <Badge variant={coach.status === 'published' ? 'secondary' : 'outline'} className="capitalize">
                                    {coach.status}
                                </Badge>
                            </div>
                            <p className="text-muted-foreground mt-3 line-clamp-2 text-sm leading-6">{coach.headline ?? 'No headline yet.'}</p>
                            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                                <MiniMetric label="Bookings" value={coach.bookings_count} />
                                <MiniMetric label="Services" value={coach.active_services_count} />
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {coach.slug && (
                                    <Button asChild size="sm" variant="outline">
                                        <Link href={route('coaches.show', coach.slug)} prefetch>
                                            Public profile
                                        </Link>
                                    </Button>
                                )}
                                <span className="text-muted-foreground self-center text-xs">Joined {formatDate(coach.created_at)}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

function CoachDashboard({
    coachStats,
    profile,
    reach,
    role,
    status,
    isAdmin,
    isCoach,
}: {
    coachStats?: CoachDashboardStats | null;
    profile?: CoachProfileSummary | null;
    reach?: ProfileReach | null;
    role: string;
    status: string;
    isAdmin: boolean;
    isCoach: boolean;
}) {
    return (
        <div className="flex h-full flex-1 flex-col gap-4 p-4">
            <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border flex flex-col justify-between gap-3 rounded-lg border p-4 md:flex-row md:items-center">
                <div>
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <LayoutDashboard className="size-4" />
                        Platform overview
                    </div>
                    <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">Sports Coach Dashboard</h1>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="capitalize">
                        {role}
                    </Badge>
                    <Badge variant="outline" className="capitalize">
                        {status}
                    </Badge>
                    {isAdmin && (
                        <Button asChild size="sm">
                            <Link href={route('admin.users.index')} prefetch>
                                <ShieldCheck />
                                Admin
                            </Link>
                        </Button>
                    )}
                    {isCoach && profile && (
                        <>
                            <Button asChild size="sm">
                                <Link href={route('coach.profile.edit')} prefetch>
                                    <Dumbbell />
                                    Profile
                                </Link>
                            </Button>
                            <Button asChild size="sm" variant="outline">
                                <Link href={route('coach.billing.index')} prefetch>
                                    <BadgeDollarSign />
                                    Billing
                                </Link>
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {coachStats && (
                <div className="grid auto-rows-min gap-4 md:grid-cols-4">
                    <StatCard
                        label="Upcoming bookings"
                        value={coachStats.bookings.upcoming}
                        icon={CalendarCheck2}
                        note={`${coachStats.bookings.total} total`}
                    />
                    <StatCard label="Completed sessions" value={coachStats.bookings.completed} icon={ClipboardList} />
                    <StatCard
                        label="Active services"
                        value={coachStats.services.active}
                        icon={Dumbbell}
                        note={`${coachStats.services.total} total`}
                    />
                    <StatCard
                        label="Average rating"
                        value={coachStats.reviews.average}
                        icon={Star}
                        note={coachStats.reviews.count === 1 ? '1 review' : `${coachStats.reviews.count} reviews`}
                    />
                </div>
            )}

            {isCoach && reach && (
                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold">Profile reach</h2>
                            <p className="text-muted-foreground mt-1 text-sm">Last 30 days on your public profile.</p>
                        </div>
                        <Badge variant="outline">30 days</Badge>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        <StatCard label="Profile views" value={reach.views} icon={Eye} />
                        <StatCard label="Contacted you" value={reach.contacts} icon={MessageCircle} />
                        <StatCard
                            label="Contact rate"
                            value={reach.views > 0 ? Math.round((reach.contacts / reach.views) * 100) : 0}
                            icon={TrendingUp}
                            suffix="%"
                        />
                    </div>
                    <div className="mt-6">
                        <ProfileReachChart days={reach.days} />
                    </div>
                </section>
            )}

            {coachStats && (
                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold">Booking pipeline</h2>
                            <p className="text-muted-foreground mt-1 text-sm">Your current booking status distribution.</p>
                        </div>
                        <Badge variant="outline">{coachStats.bookings.total} total</Badge>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <PipelineItem label="Pending" value={coachStats.bookings.pending} tone="amber" />
                        <PipelineItem label="Confirmed" value={coachStats.bookings.confirmed} tone="emerald" />
                        <PipelineItem label="Completed" value={coachStats.bookings.completed} tone="neutral" />
                        <PipelineItem label="Cancelled" value={coachStats.bookings.cancelled} tone="red" />
                    </div>
                </section>
            )}

            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="text-base font-semibold">Platform foundation</h2>
                        <Badge variant="outline">Identity</Badge>
                    </div>
                    <div className="border-border mt-4 grid gap-3 rounded-lg border p-4 text-sm md:grid-cols-3">
                        <StatusItem label="Roles" value="Admin / Coach" />
                        <StatusItem label="Verification" value="Required for coaches" />
                        <StatusItem label="Booking" value="Guest requests" />
                    </div>
                </section>

                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <h2 className="text-base font-semibold">Coach profile</h2>
                    {profile ? (
                        <div className="mt-4 flex flex-col gap-3 text-sm">
                            <div>
                                <p className="text-foreground font-medium">{profile.display_name}</p>
                                <p className="text-muted-foreground mt-1">{profile.headline ?? 'Draft profile'}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="secondary" className="capitalize">
                                    {profile.status}
                                </Badge>
                                <Badge variant="outline">Trial ends {formatDate(profile.trial_ends_at)}</Badge>
                            </div>
                            <Button asChild className="mt-1 w-fit" size="sm">
                                <Link href={route('coach.profile.edit')} prefetch>
                                    <Dumbbell />
                                    Open profile
                                </Link>
                            </Button>
                        </div>
                    ) : (
                        <p className="text-muted-foreground mt-4 text-sm">No coach profile attached to this account.</p>
                    )}
                </section>
            </div>
        </div>
    );
}

function StatCard({ label, value, icon: Icon, note, suffix }: { label: string; value: number; icon: LucideIcon; note?: string; suffix?: string }) {
    return (
        <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
            <div className="flex items-center justify-between gap-3">
                <p className="text-muted-foreground text-sm">{label}</p>
                <Icon className="text-muted-foreground size-4" />
            </div>
            <p className="text-foreground mt-3 text-3xl font-semibold tracking-normal">
                {value}
                {suffix}
            </p>
            {note && <p className="text-muted-foreground mt-1 text-xs">{note}</p>}
        </div>
    );
}

function PipelineItem({ label, value, tone }: { label: string; value: number; tone: 'amber' | 'emerald' | 'red' | 'blue' | 'neutral' }) {
    const toneClass = {
        amber: 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200',
        emerald: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200',
        red: 'bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-200',
        blue: 'bg-sky-50 text-sky-800 dark:bg-sky-950/40 dark:text-sky-200',
        neutral: 'bg-neutral-100 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200',
    }[tone];

    return (
        <div className={`rounded-lg p-4 ${toneClass}`}>
            <p className="text-sm font-medium">{label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-normal">{value}</p>
        </div>
    );
}

function HealthRow({ label, value, icon: Icon }: { label: string; value: number; icon: LucideIcon }) {
    return (
        <div className="border-border flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm">
            <span className="text-muted-foreground inline-flex items-center gap-2">
                <Icon className="size-4" />
                {label}
            </span>
            <span className="font-medium">{value}</span>
        </div>
    );
}

function MiniMetric({ label, value }: { label: string; value: number }) {
    return (
        <div className="bg-muted rounded-md p-2">
            <p className="text-muted-foreground text-xs">{label}</p>
            <p className="font-semibold">{value}</p>
        </div>
    );
}

function StatusItem({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-muted-foreground text-xs font-medium uppercase">{label}</p>
            <p className="text-foreground mt-1 font-medium">{value}</p>
        </div>
    );
}

function actionIcon(routeName: string) {
    if (routeName.includes('users') || routeName.includes('access')) {
        return <Users />;
    }

    if (routeName.includes('payments')) {
        return <BadgeDollarSign />;
    }

    if (routeName.includes('pages')) {
        return <FileText />;
    }

    if (routeName.includes('branding')) {
        return <Palette />;
    }

    if (routeName.includes('settings')) {
        return <Settings />;
    }

    return <ClipboardList />;
}

function formatDate(value?: string | null) {
    if (!value) {
        return 'not set';
    }

    return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date(value));
}

function formatDateTime(value?: string | null) {
    if (!value) {
        return 'not set';
    }

    return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(value));
}
