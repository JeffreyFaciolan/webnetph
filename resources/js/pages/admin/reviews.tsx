import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Eye, Search, Settings2, ShieldCheck, Star, TriangleAlert } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Reviews', href: route('admin.reviews.index') },
];

type Review = {
    id: number;
    reviewer_name: string;
    reviewer_email: string;
    rating: number;
    title?: string | null;
    body: string;
    status: string;
    submitted_at: string;
    approved_at?: string | null;
    hidden_at?: string | null;
    coach_reply?: string | null;
    coach_replied_at?: string | null;
    moderation_notes?: string | null;
    booking?: {
        id: number;
        starts_at: string;
        ends_at: string;
        status: string;
    } | null;
    coach_profile: {
        id: number;
        slug?: string | null;
        display_name: string;
        location?: string | null;
    };
    coach_service?: {
        id: number;
        name: string;
        duration_minutes: number;
        price: string;
    } | null;
    moderator?: {
        id: number;
        name: string;
        email: string;
    } | null;
};

type StatusOption = {
    value: string;
    label: string;
};

type AdminReviewsProps = {
    summary: {
        submitted: number;
        pending: number;
        approved: number;
        hidden: number;
    };
    reviews: Review[];
    statusOptions: StatusOption[];
};

function AdminReviews({ summary, reviews, statusOptions }: AdminReviewsProps) {
    const { flash } = usePage<SharedData>().props;
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('all');

    const filteredReviews = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        return reviews.filter((review) => {
            const matchesStatus = status === 'all' || review.status === status;
            const matchesQuery =
                normalizedQuery === '' ||
                [
                    review.title,
                    review.body,
                    review.reviewer_name,
                    review.reviewer_email,
                    review.coach_profile?.display_name,
                    review.coach_service?.name,
                ]
                    .filter(Boolean)
                    .some((value) => String(value).toLowerCase().includes(normalizedQuery));

            return matchesStatus && matchesQuery;
        });
    }, [query, reviews, status]);

    return (
        <>
            <Head title="Moderate Reviews" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <ShieldCheck className="size-4" />
                        Super admin moderation
                    </div>
                    <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">Review Moderation</h1>
                    <p className="text-muted-foreground mt-2 max-w-3xl text-sm leading-6">
                        Approve verified reviews for public coach profiles, hide reviews that need attention, and keep moderation notes in one table.
                    </p>
                    {flash?.success && (
                        <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                            {flash.success}
                        </p>
                    )}
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <SummaryCard label="Submitted" value={summary.submitted} note="Total reviews" icon={Star} />
                    <SummaryCard label="Pending" value={summary.pending} note="Needs review" icon={TriangleAlert} />
                    <SummaryCard label="Approved" value={summary.approved} note="Visible publicly" icon={Eye} />
                    <SummaryCard label="Hidden" value={summary.hidden} note="Not visible" icon={ShieldCheck} />
                </div>

                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border">
                    <div className="grid gap-3 border-b p-4 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-center">
                        <div className="relative">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                            <Input
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Search reviews, coach, reviewer, service"
                                className="pl-9"
                            />
                        </div>
                        <select
                            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                            value={status}
                            onChange={(event) => setStatus(event.target.value)}
                        >
                            <option value="all">All statuses</option>
                            {statusOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1080px] text-sm">
                            <thead className="bg-muted/60 text-muted-foreground">
                                <tr className="border-b text-left">
                                    <th className="px-4 py-3 font-medium">Review</th>
                                    <th className="px-4 py-3 font-medium">Coach</th>
                                    <th className="px-4 py-3 font-medium">Reviewer</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Moderation</th>
                                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredReviews.length === 0 && (
                                    <tr>
                                        <td className="text-muted-foreground px-4 py-8 text-center" colSpan={6}>
                                            No reviews match those filters.
                                        </td>
                                    </tr>
                                )}
                                {filteredReviews.map((review) => (
                                    <tr key={review.id} className="border-b last:border-b-0">
                                        <td className="px-4 py-3 align-top">
                                            <div className="flex items-center gap-1 text-amber-500">
                                                {Array.from({ length: review.rating }).map((_, index) => (
                                                    <Star key={index} className="size-4 fill-current" />
                                                ))}
                                            </div>
                                            <p className="text-foreground mt-2 font-medium">{review.title || 'Untitled review'}</p>
                                            <p className="text-muted-foreground mt-1 line-clamp-2 max-w-lg">{review.body}</p>
                                            {review.coach_reply && (
                                                <p className="text-muted-foreground mt-2 line-clamp-1 max-w-lg text-xs">
                                                    Reply: {review.coach_reply}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <p className="font-medium">{review.coach_profile.display_name}</p>
                                            <p className="text-muted-foreground mt-1 text-xs">{review.coach_service?.name ?? 'Coaching session'}</p>
                                            {review.coach_profile.slug && (
                                                <Button asChild variant="outline" size="sm" className="mt-2">
                                                    <Link href={route('coaches.show', review.coach_profile.slug)} prefetch>
                                                        View
                                                    </Link>
                                                </Button>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <p className="font-medium">{review.reviewer_name}</p>
                                            <p className="text-muted-foreground mt-1 text-xs">{review.reviewer_email}</p>
                                            <p className="text-muted-foreground mt-2 text-xs">{formatDate(review.submitted_at)}</p>
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <StatusBadge status={review.status} />
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <p className="text-muted-foreground line-clamp-2 max-w-xs">{review.moderation_notes || 'No notes'}</p>
                                            {review.moderator && <p className="text-muted-foreground mt-2 text-xs">By {review.moderator.name}</p>}
                                        </td>
                                        <td className="px-4 py-3 text-right align-top">
                                            <ModerateDialog review={review} statusOptions={statusOptions} />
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

AdminReviews.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default AdminReviews;

function ModerateDialog({ review, statusOptions }: { review: Review; statusOptions: StatusOption[] }) {
    const { data, setData, put, processing, errors } = useForm({
        status: review.status,
        moderation_notes: review.moderation_notes ?? '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        put(route('admin.reviews.update', review.id), { preserveScroll: true });
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button type="button" size="sm">
                    <Settings2 />
                    Moderate
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{review.title || 'Review moderation'}</DialogTitle>
                    <DialogDescription>
                        {review.coach_profile.display_name} · {review.reviewer_name} · {review.rating} out of 5
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 md:grid-cols-2">
                    <section className="text-muted-foreground rounded-lg border p-4 text-sm leading-6">{review.body}</section>
                    <section className="rounded-lg border p-4 text-sm">
                        <h3 className="text-foreground font-medium">Coach reply</h3>
                        <p className="text-muted-foreground mt-2 leading-6">{review.coach_reply || 'No coach reply yet.'}</p>
                    </section>
                </div>

                <form onSubmit={submit} className="grid gap-4 rounded-lg border p-4 md:grid-cols-[220px_minmax(0,1fr)]">
                    <div className="grid gap-2">
                        <Label>Status</Label>
                        <select
                            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                            value={data.status}
                            onChange={(event) => setData('status', event.target.value)}
                            disabled={processing}
                        >
                            {statusOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.status} />
                    </div>
                    <div className="grid gap-2">
                        <Label>Moderation notes</Label>
                        <textarea
                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-24 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                            value={data.moderation_notes}
                            onChange={(event) => setData('moderation_notes', event.target.value)}
                            disabled={processing}
                        />
                        <InputError message={errors.moderation_notes} />
                    </div>
                    <DialogFooter className="md:col-span-2">
                        <Button type="submit" disabled={processing}>
                            Save moderation
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function SummaryCard({ label, value, note, icon: Icon }: { label: string; value: number; note: string; icon: typeof Star }) {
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

function StatusBadge({ status }: { status: string }) {
    const variant = status === 'hidden' ? 'destructive' : status === 'approved' ? 'secondary' : 'outline';

    return (
        <Badge variant={variant} className="capitalize">
            {status}
        </Badge>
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
