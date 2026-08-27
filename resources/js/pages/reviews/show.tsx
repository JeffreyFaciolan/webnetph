import InputError from '@/components/input-error';
import { SiteFooter, SiteHeader } from '@/components/public/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type ContentPage, type SharedData, type SiteBranding } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Clock, Send, UserRound } from 'lucide-react';
import { FormEvent } from 'react';

type Review = {
    public_token: string;
    reviewer_name: string;
    reviewer_email: string;
    rating?: number | null;
    title?: string | null;
    body?: string | null;
    status: string;
    submitted_at?: string | null;
    booking?: {
        id: number;
        starts_at: string;
        ends_at: string;
        status: string;
    } | null;
    coach_profile: {
        id: number;
        slug: string;
        display_name: string;
        headline?: string | null;
        location?: string | null;
        profile_photo_url?: string | null;
    };
    coach_service?: {
        id: number;
        name: string;
        duration_minutes: number;
        price: string;
    } | null;
};

type ReviewProps = {
    branding: SiteBranding;
    navPages: ContentPage[];
    review: Review;
};

export default function GuestReviewShow({ branding, navPages, review }: ReviewProps) {
    const { flash } = usePage<SharedData>().props;
    const submitted = Boolean(review.submitted_at);
    const { data, setData, post, processing, errors } = useForm({
        rating: review.rating?.toString() ?? '5',
        title: review.title ?? '',
        body: review.body ?? '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        post(route('reviews.store', review.public_token), { preserveScroll: true });
    }

    return (
        <>
            <Head title={`Review ${review.coach_profile.display_name}`}>
                {branding.favicon_url && <link rel="icon" href={branding.favicon_url} />}
            </Head>
            <div className="min-h-screen bg-neutral-50 text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
                <SiteHeader branding={branding} navPages={navPages} />

                <main className="mx-auto grid w-full max-w-5xl gap-5 px-4 py-8 sm:px-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:px-8">
                    <section className="rounded-lg border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
                        <div className="flex items-start gap-4">
                            {review.coach_profile.profile_photo_url ? (
                                <img src={review.coach_profile.profile_photo_url} alt={review.coach_profile.display_name} className="size-16 rounded-lg object-cover" />
                            ) : (
                                <div className="grid size-16 place-items-center rounded-lg bg-neutral-100 dark:bg-neutral-800">
                                    <UserRound className="size-7 text-neutral-400" />
                                </div>
                            )}
                            <div>
                                <Badge variant="secondary">Verified session</Badge>
                                <h1 className="mt-3 text-2xl font-semibold tracking-normal">{review.coach_profile.display_name}</h1>
                                <p className="mt-1 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{review.coach_profile.headline}</p>
                            </div>
                        </div>

                        <div className="mt-5 grid gap-3 text-sm text-neutral-600 dark:text-neutral-300">
                            <Info label="Service" value={review.coach_service?.name ?? 'Coaching session'} />
                            {review.booking && <Info label="Completed" value={formatDateTime(review.booking.ends_at)} />}
                            <Info label="Reviewer" value={`${review.reviewer_name} (${review.reviewer_email})`} />
                        </div>

                        <Button asChild variant="outline" className="mt-5 w-full">
                            <Link href={route('coaches.show', review.coach_profile.slug)} prefetch>
                                Coach profile
                            </Link>
                        </Button>
                    </section>

                    <section className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
                        {flash?.success && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">{flash.success}</div>}

                        {submitted ? (
                            <div className="grid min-h-80 place-items-center text-center">
                                <div>
                                    <CheckCircle2 className="mx-auto size-12 text-emerald-600" />
                                    <h2 className="mt-4 text-2xl font-semibold tracking-normal">Review received</h2>
                                    <p className="mt-2 max-w-md text-sm leading-6 text-neutral-600 dark:text-neutral-300">Your review is queued for moderation before it appears on the coach profile.</p>
                                    <Badge variant="outline" className="mt-4 capitalize">
                                        {review.status}
                                    </Badge>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={submit} className="grid gap-5">
                                <div>
                                    <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                                        <Clock className="size-4" />
                                        Review invitation
                                    </div>
                                    <h2 className="mt-2 text-2xl font-semibold tracking-normal">How was your session?</h2>
                                </div>

                                <div className="grid gap-2">
                                    <Label>Rating</Label>
                                    <select className="border-input bg-background h-10 rounded-md border px-3 text-sm" value={data.rating} onChange={(event) => setData('rating', event.target.value)} disabled={processing}>
                                        {[5, 4, 3, 2, 1].map((rating) => (
                                            <option key={rating} value={rating}>
                                                {rating} star{rating === 1 ? '' : 's'}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.rating} />
                                </div>

                                <div className="grid gap-2">
                                    <Label>Title</Label>
                                    <Input value={data.title} onChange={(event) => setData('title', event.target.value)} disabled={processing} />
                                    <InputError message={errors.title} />
                                </div>

                                <div className="grid gap-2">
                                    <Label>Review</Label>
                                    <textarea
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-36 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                        value={data.body}
                                        onChange={(event) => setData('body', event.target.value)}
                                        disabled={processing}
                                    />
                                    <InputError message={errors.body || errors.review} />
                                </div>

                                <Button type="submit" disabled={processing}>
                                    <Send />
                                    Submit review
                                </Button>
                            </form>
                        )}
                    </section>
                </main>

                <SiteFooter branding={branding} navPages={navPages} />
            </div>
        </>
    );
}

function Info({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
            <p className="text-xs uppercase text-neutral-500 dark:text-neutral-400">{label}</p>
            <p className="mt-1 font-medium text-neutral-950 dark:text-neutral-50">{value}</p>
        </div>
    );
}

function formatDateTime(value: string) {
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}
