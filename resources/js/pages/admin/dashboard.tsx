import { AdminPageHeader, adminTitle } from '@/components/admin/page-header';
import { StatusBadge, formatDateTime } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type PublicationState, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Eye, Inbox, Pencil } from 'lucide-react';

type Props = {
    stats: { type: string; label: string; url: string; published: number; total: number }[];
    awaiting: {
        type: string;
        type_label: string;
        title: string;
        state: PublicationState;
        published_at: string | null;
        updated_at: string | null;
        edit_url: string;
        preview_url: string;
    }[];
    newInquiries: number;
    recentInquiries: {
        id: number;
        name: string;
        email: string;
        subject: string;
        status: string;
        status_label: string;
        created_at: string | null;
        url: string;
    }[];
};

function Dashboard({ stats, awaiting, newInquiries, recentInquiries }: Props) {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title={adminTitle('Dashboard')} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <AdminPageHeader title={`Welcome, ${auth.user.name}`} description="Recent inquiries and content that is not live yet." />

                <section aria-labelledby="stats-heading">
                    <h2 id="stats-heading" className="sr-only">
                        Content overview
                    </h2>
                    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-7">
                        <li>
                            <Link
                                href={route('admin.inquiries.index', { status: 'new' })}
                                className="bg-card border-border hover:border-primary block rounded-xl border p-4"
                            >
                                <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                                    <Inbox className="size-3.5" aria-hidden="true" /> New inquiries
                                </p>
                                <p className="mt-2 text-2xl font-semibold">{newInquiries}</p>
                            </Link>
                        </li>
                        {stats.map((stat) => (
                            <li key={stat.type}>
                                <Link href={stat.url} className="bg-card border-border hover:border-primary block rounded-xl border p-4">
                                    <p className="text-muted-foreground text-xs font-medium">{stat.label}</p>
                                    <p className="mt-2 text-2xl font-semibold">
                                        {stat.published}
                                        <span className="text-muted-foreground text-sm font-normal"> / {stat.total} live</span>
                                    </p>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                <div className="grid gap-6 xl:grid-cols-2">
                    <section aria-labelledby="inquiries-heading" className="bg-card border-border rounded-xl border">
                        <div className="border-border flex items-center justify-between border-b p-4">
                            <h2 id="inquiries-heading" className="font-semibold">
                                Recent inquiries
                            </h2>
                            <Button asChild variant="ghost" size="sm">
                                <Link href={route('admin.inquiries.index')}>View all</Link>
                            </Button>
                        </div>
                        {recentInquiries.length === 0 ? (
                            <p className="text-muted-foreground p-6 text-sm">No inquiries yet.</p>
                        ) : (
                            <ul className="divide-border divide-y">
                                {recentInquiries.map((inquiry) => (
                                    <li key={inquiry.id} className="flex items-start justify-between gap-4 p-4">
                                        <div className="min-w-0">
                                            <Link href={inquiry.url} className="font-medium hover:underline">
                                                {inquiry.name}
                                            </Link>
                                            <p className="text-muted-foreground truncate text-sm">{inquiry.subject}</p>
                                            <p className="text-muted-foreground text-xs">{formatDateTime(inquiry.created_at)}</p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${inquiry.status === 'new' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' : 'bg-muted text-muted-foreground'}`}
                                        >
                                            {inquiry.status_label}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section aria-labelledby="awaiting-heading" className="bg-card border-border rounded-xl border">
                        <div className="border-border border-b p-4">
                            <h2 id="awaiting-heading" className="font-semibold">
                                Awaiting publication
                            </h2>
                            <p className="text-muted-foreground text-xs">Drafts and scheduled items, most recently edited first.</p>
                        </div>
                        {awaiting.length === 0 ? (
                            <p className="text-muted-foreground p-6 text-sm">Everything is published.</p>
                        ) : (
                            <ul className="divide-border divide-y">
                                {awaiting.map((item) => (
                                    <li key={item.edit_url} className="flex items-center justify-between gap-4 p-4">
                                        <div className="min-w-0">
                                            <p className="truncate font-medium">{item.title}</p>
                                            <p className="text-muted-foreground text-xs">
                                                {item.type_label} · edited {formatDateTime(item.updated_at)}
                                                {item.state === 'scheduled' && ` · goes live ${formatDateTime(item.published_at)}`}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-1">
                                            <StatusBadge state={item.state} />
                                            <Button asChild size="icon-sm" variant="ghost">
                                                <a href={item.preview_url} target="_blank" rel="noopener noreferrer">
                                                    <Eye />
                                                    <span className="sr-only">Preview {item.title}</span>
                                                </a>
                                            </Button>
                                            <Button asChild size="icon-sm" variant="ghost">
                                                <Link href={item.edit_url}>
                                                    <Pencil />
                                                    <span className="sr-only">Edit {item.title}</span>
                                                </Link>
                                            </Button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={[{ title: 'Dashboard', href: route('admin.dashboard') }]}>{page}</AppLayout>;

export default Dashboard;
