import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { usePlatformFormat } from '@/lib/platform-format';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { BadgeDollarSign, Eye, Search, Settings2, ShieldCheck, XCircle } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Payments', href: route('admin.payments.index') },
];

type Payment = {
    id: number;
    status: string;
    amount: string;
    reference_number?: string | null;
    payer_name?: string | null;
    proof_url: string;
    plan_name: string;
    plan_price: string;
    duration_days: number;
    payment_method_name?: string | null;
    payment_account_name?: string | null;
    payment_account_number?: string | null;
    notes?: string | null;
    admin_notes?: string | null;
    submitted_at: string;
    reviewed_at?: string | null;
    coach_profile: {
        id: number;
        slug?: string | null;
        display_name: string;
        trial_ends_at?: string | null;
        user?: {
            id: number;
            name: string;
            email: string;
            status: string;
        } | null;
    };
    coach_subscription?: {
        id: number;
        plan_name: string;
        starts_at: string;
        ends_at: string;
        status: string;
    } | null;
    reviewer?: {
        id: number;
        name: string;
        email: string;
    } | null;
};

type StatusOption = {
    value: string;
    label: string;
};

type AdminPaymentsProps = {
    summary: {
        total: number;
        pending: number;
        approved: number;
        rejected: number;
    };
    payments: Payment[];
    statusOptions: StatusOption[];
};

function AdminPayments({ summary, payments, statusOptions }: AdminPaymentsProps) {
    const { flash } = usePage<SharedData>().props;
    const { formatMoney, formatDate } = usePlatformFormat();
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('all');

    const filteredPayments = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        return payments.filter((payment) => {
            const matchesStatus = status === 'all' || payment.status === status;
            const matchesQuery =
                normalizedQuery === '' ||
                [
                    payment.plan_name,
                    payment.reference_number,
                    payment.payer_name,
                    payment.payment_method_name,
                    payment.coach_profile?.display_name,
                    payment.coach_profile?.user?.email,
                ]
                    .filter(Boolean)
                    .some((value) => String(value).toLowerCase().includes(normalizedQuery));

            return matchesStatus && matchesQuery;
        });
    }, [payments, query, status]);

    return (
        <>
            <Head title="Payment Review" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <ShieldCheck className="size-4" />
                        Manual payment operations
                    </div>
                    <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">Payment Review</h1>
                    <p className="text-muted-foreground mt-2 max-w-3xl text-sm leading-6">
                        Review coach payment proofs and activate subscriptions after verification.
                    </p>
                    {flash?.success && (
                        <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                            {flash.success}
                        </p>
                    )}
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <SummaryCard label="Total" value={summary.total} icon={BadgeDollarSign} note="Submitted proofs" />
                    <SummaryCard label="Pending" value={summary.pending} icon={Settings2} note="Needs review" />
                    <SummaryCard label="Approved" value={summary.approved} icon={ShieldCheck} note="Activated" />
                    <SummaryCard label="Rejected" value={summary.rejected} icon={XCircle} note="Not activated" />
                </div>

                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border">
                    <div className="grid gap-3 border-b p-4 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-center">
                        <div className="relative">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                            <Input
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Search coach, email, plan, reference"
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
                        <table className="w-full min-w-[1100px] text-sm">
                            <thead className="bg-muted/60 text-muted-foreground">
                                <tr className="border-b text-left">
                                    <th className="px-4 py-3 font-medium">Coach</th>
                                    <th className="px-4 py-3 font-medium">Plan</th>
                                    <th className="px-4 py-3 font-medium">Payment</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Subscription</th>
                                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPayments.length === 0 && (
                                    <tr>
                                        <td className="text-muted-foreground px-4 py-8 text-center" colSpan={6}>
                                            No payments match those filters.
                                        </td>
                                    </tr>
                                )}
                                {filteredPayments.map((payment) => (
                                    <tr key={payment.id} className="border-b last:border-b-0">
                                        <td className="px-4 py-3 align-top">
                                            <p className="font-medium">{payment.coach_profile.display_name}</p>
                                            <p className="text-muted-foreground mt-1 text-xs">{payment.coach_profile.user?.email ?? 'No email'}</p>
                                            {payment.coach_profile.slug && (
                                                <Button asChild variant="outline" size="sm" className="mt-2">
                                                    <Link href={route('coaches.show', payment.coach_profile.slug)} prefetch>
                                                        Profile
                                                    </Link>
                                                </Button>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <p className="font-medium">{payment.plan_name}</p>
                                            <p className="text-muted-foreground mt-1 text-xs">
                                                {payment.duration_days} days · {formatMoney(payment.plan_price)}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <p className="font-medium">{formatMoney(payment.amount)}</p>
                                            <p className="text-muted-foreground mt-1 text-xs">{payment.payment_method_name ?? 'Manual payment'}</p>
                                            <p className="text-muted-foreground mt-1 text-xs">Ref: {payment.reference_number || 'None'}</p>
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <StatusBadge status={payment.status} />
                                            <p className="text-muted-foreground mt-2 text-xs">{formatDate(payment.submitted_at)}</p>
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            {payment.coach_subscription ? (
                                                <div>
                                                    <p className="font-medium">{payment.coach_subscription.plan_name}</p>
                                                    <p className="text-muted-foreground mt-1 text-xs">
                                                        Until {formatDate(payment.coach_subscription.ends_at)}
                                                    </p>
                                                </div>
                                            ) : (
                                                <p className="text-muted-foreground">Not active</p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right align-top">
                                            <div className="flex justify-end gap-2">
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href={payment.proof_url}>
                                                        <Eye />
                                                        Proof
                                                    </Link>
                                                </Button>
                                                <ReviewDialog payment={payment} />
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

AdminPayments.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default AdminPayments;

function ReviewDialog({ payment }: { payment: Payment }) {
    const { formatMoney, formatDate } = usePlatformFormat();
    const { data, setData, put, processing, errors } = useForm({
        status: payment.status === 'approved' || payment.status === 'rejected' ? payment.status : 'approved',
        admin_notes: payment.admin_notes ?? '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        put(route('admin.payments.update', payment.id), { preserveScroll: true });
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button type="button" size="sm" disabled={payment.status !== 'pending'}>
                    <Settings2 />
                    Review
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{payment.coach_profile.display_name}</DialogTitle>
                    <DialogDescription>
                        {payment.plan_name} · {formatMoney(payment.amount)} · {payment.payment_method_name ?? 'Manual payment'}
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 md:grid-cols-2">
                    <section className="rounded-lg border p-4 text-sm">
                        <h3 className="font-medium">Payment details</h3>
                        <dl className="text-muted-foreground mt-3 grid gap-2">
                            <Detail label="Reference" value={payment.reference_number || 'None'} />
                            <Detail label="Payer" value={payment.payer_name || 'Not provided'} />
                            <Detail label="Submitted" value={formatDate(payment.submitted_at)} />
                            <Detail label="Coach note" value={payment.notes || 'None'} />
                        </dl>
                    </section>
                    <section className="rounded-lg border p-4 text-sm">
                        <h3 className="font-medium">Plan snapshot</h3>
                        <dl className="text-muted-foreground mt-3 grid gap-2">
                            <Detail label="Plan" value={payment.plan_name} />
                            <Detail label="Price" value={formatMoney(payment.plan_price)} />
                            <Detail label="Duration" value={`${payment.duration_days} days`} />
                            <Detail label="Method" value={payment.payment_method_name || 'Manual payment'} />
                        </dl>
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
                            <option value="approved">Approve</option>
                            <option value="rejected">Reject</option>
                        </select>
                        <InputError message={errors.status} />
                    </div>
                    <div className="grid gap-2">
                        <Label>Admin notes</Label>
                        <textarea
                            className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
                            value={data.admin_notes}
                            onChange={(event) => setData('admin_notes', event.target.value)}
                            disabled={processing}
                        />
                        <InputError message={errors.admin_notes} />
                    </div>
                    <DialogFooter className="md:col-span-2">
                        <Button type="submit" disabled={processing}>
                            Save review
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function SummaryCard({ label, value, note, icon: Icon }: { label: string; value: number; note: string; icon: typeof BadgeDollarSign }) {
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
        <div>
            <dt className="text-xs uppercase">{label}</dt>
            <dd className="text-foreground mt-1 break-words">{value}</dd>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const variant = status === 'approved' ? 'secondary' : status === 'rejected' ? 'destructive' : 'outline';
    return (
        <Badge variant={variant} className="capitalize">
            {status}
        </Badge>
    );
}
