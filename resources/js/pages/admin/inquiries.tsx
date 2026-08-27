import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type OjtInquiry, type OjtProgram, type PaginatedData, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Clock, Inbox, Mail, Phone, School, Search, UserRoundCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Inquiries', href: route('admin.inquiries.index') },
];

type InquiryFilters = {
    status: string;
    program_id: string;
    search: string;
};

type InquirySummary = {
    total: number;
    pending: number;
    inReview: number;
    responded: number;
};

type InquiriesProps = {
    inquiries: PaginatedData<OjtInquiry>;
    programs: Pick<OjtProgram, 'id' | 'title'>[];
    statuses: string[];
    filters: InquiryFilters;
    summary: InquirySummary;
};

export default function Inquiries({ inquiries, programs, statuses, filters, summary }: InquiriesProps) {
    const { flash } = usePage<SharedData>().props;
    const [draftFilters, setDraftFilters] = useState(filters);

    function applyFilters(event?: FormEvent) {
        event?.preventDefault();
        router.get(route('admin.inquiries.index'), compactFilters(draftFilters), {
            preserveState: true,
            preserveScroll: true,
        });
    }

    function clearFilters() {
        const nextFilters = { status: 'all', program_id: 'all', search: '' };
        setDraftFilters(nextFilters);
        router.get(route('admin.inquiries.index'), {}, { preserveState: true, preserveScroll: true });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Inquiries" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <Inbox className="size-4" />
                        Student inquiries
                    </div>
                    <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">Inquiry management</h1>
                    {flash?.success && (
                        <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                            {flash.success}
                        </p>
                    )}
                </div>

                <div className="grid gap-4 md:grid-cols-4">
                    <SummaryCard label="Total" value={summary.total} />
                    <SummaryCard label="Pending" value={summary.pending} />
                    <SummaryCard label="In review" value={summary.inReview} />
                    <SummaryCard label="Responded" value={summary.responded} />
                </div>

                <form onSubmit={applyFilters} className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_220px_220px_auto_auto] lg:items-end">
                        <label className="grid gap-2 text-sm">
                            <span className="font-medium">Search</span>
                            <div className="relative">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                <Input
                                    className="pl-9"
                                    value={draftFilters.search}
                                    onChange={(event) => setDraftFilters((current) => ({ ...current, search: event.target.value }))}
                                    placeholder="Name, email, school, course"
                                />
                            </div>
                        </label>
                        <label className="grid gap-2 text-sm">
                            <span className="font-medium">Status</span>
                            <Select
                                value={draftFilters.status}
                                onValueChange={(value) => setDraftFilters((current) => ({ ...current, status: value }))}
                            >
                                <SelectTrigger className="w-full capitalize">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All statuses</SelectItem>
                                    {statuses.map((status) => (
                                        <SelectItem key={status} value={status} className="capitalize">
                                            {formatStatus(status)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </label>
                        <label className="grid gap-2 text-sm">
                            <span className="font-medium">Program</span>
                            <Select
                                value={draftFilters.program_id}
                                onValueChange={(value) => setDraftFilters((current) => ({ ...current, program_id: value }))}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All programs</SelectItem>
                                    {programs.map((program) => (
                                        <SelectItem key={program.id} value={String(program.id)}>
                                            {program.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </label>
                        <Button type="submit" className="w-full lg:w-auto">
                            <Search />
                            Filter
                        </Button>
                        <Button type="button" variant="outline" onClick={clearFilters} className="w-full lg:w-auto">
                            Clear
                        </Button>
                    </div>
                </form>

                <section className="grid gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-base font-semibold">Inquiry inbox</h2>
                        <Badge variant="outline">
                            {inquiries.from ?? 0}-{inquiries.to ?? 0} of {inquiries.total}
                        </Badge>
                    </div>

                    {inquiries.data.length > 0 ? (
                        inquiries.data.map((inquiry) => <InquiryCard key={inquiry.id} inquiry={inquiry} statuses={statuses} />)
                    ) : (
                        <div className="border-border text-muted-foreground rounded-lg border border-dashed p-6 text-sm">
                            No inquiries match the current filters.
                        </div>
                    )}

                    {inquiries.links.length > 3 && <Pagination links={inquiries.links} />}
                </section>
            </div>
        </AppLayout>
    );
}

function InquiryCard({ inquiry, statuses }: { inquiry: OjtInquiry; statuses: string[] }) {
    function updateStatus(status: string) {
        router.put(
            route('admin.inquiries.update', inquiry.id),
            { status },
            {
                preserveScroll: true,
            },
        );
    }

    return (
        <article className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_220px] xl:items-start">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-foreground truncate text-lg font-semibold tracking-normal">{inquiry.full_name}</h3>
                        <StatusBadge status={inquiry.status} />
                        <Badge variant="outline">{inquiry.program?.title ?? 'General inquiry'}</Badge>
                    </div>
                    <div className="text-muted-foreground mt-3 grid gap-2 text-sm md:grid-cols-2 xl:grid-cols-4">
                        <InfoLine icon={Mail} value={inquiry.email} />
                        <InfoLine icon={Phone} value={inquiry.phone || 'No phone'} />
                        <InfoLine icon={School} value={inquiry.school || 'No school'} />
                        <InfoLine icon={Clock} value={formatDate(inquiry.created_at)} />
                    </div>
                    <div className="text-muted-foreground mt-3 grid gap-2 text-sm md:grid-cols-2">
                        <p>
                            <span className="text-foreground font-medium">Course:</span> {inquiry.course || 'Not provided'}
                        </p>
                        <p>
                            <span className="text-foreground font-medium">Year level:</span> {inquiry.year_level || 'Not provided'}
                        </p>
                    </div>
                    <div className="border-border mt-4 rounded-lg border p-3 text-sm leading-6 whitespace-pre-line">
                        {inquiry.message || 'No message provided.'}
                    </div>
                </div>

                <div className="grid gap-3">
                    <label className="grid gap-2 text-sm">
                        <span className="font-medium">Status</span>
                        <Select value={inquiry.status} onValueChange={updateStatus}>
                            <SelectTrigger className="w-full capitalize">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {statuses.map((status) => (
                                    <SelectItem key={status} value={status} className="capitalize">
                                        {formatStatus(status)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </label>
                    <div className="text-muted-foreground bg-muted/50 grid gap-2 rounded-lg p-3 text-xs leading-5">
                        <p className="flex items-center gap-2">
                            <UserRoundCheck className="size-3.5" />
                            {inquiry.assignee?.name ?? 'Unassigned'}
                        </p>
                        <p>Responded: {inquiry.responded_at ? formatDate(inquiry.responded_at) : 'Not yet'}</p>
                    </div>
                </div>
            </div>
        </article>
    );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
    return (
        <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
            <p className="text-muted-foreground text-sm">{label}</p>
            <p className="text-foreground mt-3 text-3xl font-semibold tracking-normal">{value}</p>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const variant = status === 'pending' ? 'destructive' : status === 'responded' || status === 'closed' ? 'secondary' : 'outline';

    return (
        <Badge variant={variant} className="capitalize">
            {formatStatus(status)}
        </Badge>
    );
}

function InfoLine({ icon: Icon, value }: { icon: typeof Mail; value: string }) {
    return (
        <p className="flex min-w-0 items-center gap-2">
            <Icon className="size-4 shrink-0" />
            <span className="truncate">{value}</span>
        </p>
    );
}

function Pagination({ links }: { links: { url?: string | null; label: string; active: boolean }[] }) {
    return (
        <div className="flex flex-wrap gap-2">
            {links.map((link, index) => {
                const label = cleanPaginationLabel(link.label);

                if (!link.url) {
                    return (
                        <Button key={`${label}-${index}`} type="button" variant="outline" size="sm" disabled>
                            {label}
                        </Button>
                    );
                }

                return (
                    <Button key={`${label}-${index}`} asChild variant={link.active ? 'default' : 'outline'} size="sm">
                        <Link href={link.url} preserveScroll preserveState>
                            {label}
                        </Link>
                    </Button>
                );
            })}
        </div>
    );
}

function compactFilters(filters: InquiryFilters) {
    return {
        ...(filters.status !== 'all' ? { status: filters.status } : {}),
        ...(filters.program_id !== 'all' ? { program_id: filters.program_id } : {}),
        ...(filters.search.trim() !== '' ? { search: filters.search.trim() } : {}),
    };
}

function formatStatus(status: string) {
    return status.replace('-', ' ');
}

function formatDate(value?: string | null) {
    if (!value) {
        return 'No date';
    }

    return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(value));
}

function cleanPaginationLabel(label: string) {
    return label.replace('&laquo;', 'Previous').replace('&raquo;', 'Next');
}
