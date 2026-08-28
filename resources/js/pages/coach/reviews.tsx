import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PaginatedData, type SharedData } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { MessageSquareReply, Star, Trophy } from 'lucide-react';
import { FormEvent } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Reviews', href: route('coach.reviews.index') },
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
    coach_reply?: string | null;
    coach_replied_at?: string | null;
    booking?: {
        id: number;
        starts_at: string;
        ends_at: string;
        status: string;
    } | null;
    coach_service?: {
        id: number;
        name: string;
        duration_minutes: number;
        price: string;
    } | null;
};

type ReviewsProps = {
    reviews: PaginatedData<Review>;
    summary: {
        submitted: number;
        approved: number;
        averageRating: number;
    };
};

function CoachReviews({ reviews, summary }: ReviewsProps) {
    const { flash } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Coach Reviews" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {flash?.success && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                        {flash.success}
                    </div>
                )}

                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <Star className="size-4" />
                        Verified customer feedback
                    </div>
                    <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">Reviews</h1>
                    <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
                        Respond to submitted reviews and track what is publicly approved by the admin team.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <SummaryCard label="Submitted" value={summary.submitted} note="Total received" />
                    <SummaryCard label="Approved" value={summary.approved} note="Visible publicly" />
                    <SummaryCard label="Average" value={summary.averageRating || 0} note="Approved reviews" />
                </div>

                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[920px] text-sm">
                            <thead className="bg-muted/60 text-muted-foreground">
                                <tr className="border-b text-left">
                                    <th className="px-4 py-3 font-medium">Review</th>
                                    <th className="px-4 py-3 font-medium">Session</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Reply</th>
                                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reviews.data.length === 0 && (
                                    <tr>
                                        <td className="text-muted-foreground px-4 py-8 text-center" colSpan={5}>
                                            No submitted reviews yet.
                                        </td>
                                    </tr>
                                )}
                                {reviews.data.map((review) => (
                                    <tr key={review.id} className="border-b last:border-b-0">
                                        <td className="px-4 py-3 align-top">
                                            <div className="flex items-center gap-1 text-amber-500">
                                                {Array.from({ length: review.rating }).map((_, index) => (
                                                    <Star key={index} className="size-4 fill-current" />
                                                ))}
                                            </div>
                                            <p className="text-foreground mt-2 font-medium">{review.title || 'Untitled review'}</p>
                                            <p className="text-muted-foreground mt-1 line-clamp-2 max-w-xl">{review.body}</p>
                                            <p className="text-muted-foreground mt-2 text-xs">
                                                {review.reviewer_name} · {formatDate(review.submitted_at)}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <p className="font-medium">{review.coach_service?.name ?? 'Coaching session'}</p>
                                            {review.booking && (
                                                <p className="text-muted-foreground mt-1 text-xs">{formatDate(review.booking.ends_at)}</p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <StatusBadge status={review.status} />
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <p className="text-muted-foreground line-clamp-2 max-w-xs">{review.coach_reply || 'No reply yet'}</p>
                                        </td>
                                        <td className="px-4 py-3 text-right align-top">
                                            <ReplyDialog review={review} />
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

CoachReviews.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default CoachReviews;

function ReplyDialog({ review }: { review: Review }) {
    const { data, setData, put, processing, errors } = useForm({
        coach_reply: review.coach_reply ?? '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        put(route('coach.reviews.reply', review.id), { preserveScroll: true });
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button type="button" size="sm" variant="outline">
                    <MessageSquareReply />
                    Reply
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>{review.title || 'Review reply'}</DialogTitle>
                    <DialogDescription>
                        {review.reviewer_name} rated this session {review.rating} out of 5.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <div className="text-muted-foreground rounded-lg border p-4 text-sm leading-6">{review.body}</div>
                    <div className="grid gap-2">
                        <Label>Coach reply</Label>
                        <textarea
                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-32 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                            value={data.coach_reply}
                            onChange={(event) => setData('coach_reply', event.target.value)}
                            disabled={processing}
                        />
                        <InputError message={errors.coach_reply} />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={processing}>
                            Save reply
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function SummaryCard({ label, value, note }: { label: string; value: number; note: string }) {
    return (
        <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
            <div className="flex items-center justify-between gap-3">
                <p className="text-muted-foreground text-sm">{label}</p>
                <Trophy className="text-muted-foreground size-4" />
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
