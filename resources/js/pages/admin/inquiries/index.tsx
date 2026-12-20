import { AdminPageHeader, adminTitle } from '@/components/admin/page-header';
import { formatDateTime } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { type Paginated } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';

type Row = {
    id: number;
    name: string;
    email: string;
    company: string | null;
    subject: string;
    product: string | null;
    status: string;
    status_label: string;
    is_read: boolean;
    created_at: string | null;
};

type Props = {
    inquiries: Paginated<Row>;
    filters: { status: string | null; q: string };
    statuses: { value: string; label: string }[];
};

function Inquiries({ inquiries, filters, statuses }: Props) {
    const [query, setQuery] = useState(filters.q);

    function apply(next: { status?: string | null; q?: string }) {
        const params = { status: filters.status, q: filters.q, ...next };
        router.get(route('admin.inquiries.index'), Object.fromEntries(Object.entries(params).filter(([, value]) => value)), {
            preserveState: true,
            replace: true,
        });
    }

    return (
        <>
            <Head title={adminTitle('Inquiries')} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <AdminPageHeader
                    title="Inquiries"
                    description="Messages sent through the contact form. Each one is also emailed to the inquiry address in Site settings."
                />

                <div className="flex flex-col gap-3 sm:flex-row">
                    <form
                        role="search"
                        className="flex gap-2"
                        onSubmit={(event) => {
                            event.preventDefault();
                            apply({ q: query });
                        }}
                    >
                        <label htmlFor="inquiry-q" className="sr-only">
                            Search inquiries
                        </label>
                        <Input
                            id="inquiry-q"
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Name, email, company…"
                            className="h-9 sm:w-64"
                        />
                        <Button type="submit" variant="outline">
                            <Search />
                            Search
                        </Button>
                    </form>
                    <label htmlFor="inquiry-status" className="sr-only">
                        Filter by status
                    </label>
                    <select
                        id="inquiry-status"
                        value={filters.status ?? ''}
                        onChange={(event) => apply({ status: event.target.value || null })}
                        className="bg-input/50 h-9 rounded-2xl px-3 text-sm sm:w-44"
                    >
                        <option value="">All statuses</option>
                        {statuses.map((status) => (
                            <option key={status.value} value={status.value}>
                                {status.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="bg-card border-border overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <caption className="sr-only">Inquiries</caption>
                        <thead className="text-muted-foreground border-border border-b text-left text-xs uppercase">
                            <tr>
                                <th scope="col" className="px-4 py-3 font-medium">
                                    From
                                </th>
                                <th scope="col" className="px-4 py-3 font-medium">
                                    Subject
                                </th>
                                <th scope="col" className="px-4 py-3 font-medium">
                                    Status
                                </th>
                                <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">
                                    Received
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {inquiries.data.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="text-muted-foreground px-4 py-10 text-center">
                                        No inquiries found.
                                    </td>
                                </tr>
                            )}
                            {inquiries.data.map((inquiry) => (
                                <tr key={inquiry.id} className="border-border border-b last:border-0">
                                    <td className="px-4 py-3">
                                        <Link
                                            href={route('admin.inquiries.show', inquiry.id)}
                                            className={`hover:underline ${inquiry.is_read ? '' : 'font-semibold'}`}
                                        >
                                            {inquiry.name}
                                            {!inquiry.is_read && <span className="sr-only"> (unread)</span>}
                                        </Link>
                                        <p className="text-muted-foreground text-xs">
                                            {inquiry.email}
                                            {inquiry.company && ` · ${inquiry.company}`}
                                        </p>
                                    </td>
                                    <td className="max-w-md px-4 py-3">
                                        <p className="truncate">{inquiry.subject}</p>
                                        {inquiry.product && <p className="text-muted-foreground truncate text-xs">About: {inquiry.product}</p>}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${inquiry.status === 'new' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' : inquiry.status === 'in_progress' ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300' : 'bg-muted text-muted-foreground'}`}
                                        >
                                            {inquiry.status_label}
                                        </span>
                                    </td>
                                    <td className="text-muted-foreground hidden px-4 py-3 text-xs md:table-cell">
                                        {formatDateTime(inquiry.created_at)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {inquiries.last_page > 1 && (
                    <nav aria-label="Pagination" className="flex flex-wrap justify-center gap-1">
                        {inquiries.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={index}
                                    href={link.url}
                                    preserveState
                                    aria-current={link.active ? 'page' : undefined}
                                    className={`rounded-md px-3 py-1.5 text-sm ${link.active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ) : (
                                <span
                                    key={index}
                                    className="text-muted-foreground px-3 py-1.5 text-sm"
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ),
                        )}
                    </nav>
                )}
            </div>
        </>
    );
}

Inquiries.layout = (page: React.ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Dashboard', href: route('admin.dashboard') },
            { title: 'Inquiries', href: route('admin.inquiries.index') },
        ]}
    >
        {page}
    </AppLayout>
);

export default Inquiries;
