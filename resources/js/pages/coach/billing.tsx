import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { usePlatformFormat } from '@/lib/platform-format';
import { type BreadcrumbItem, type PaginatedData, type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { BadgeDollarSign, CalendarDays, FileCheck2, ReceiptText, ShieldCheck } from 'lucide-react';
import { FormEvent, useMemo } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Billing', href: route('coach.billing.index') },
];

type Plan = {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    price: string;
    duration_days: number;
};

type PaymentMethod = {
    id: number;
    name: string;
    slug: string;
    account_name?: string | null;
    account_number?: string | null;
    instructions?: string | null;
};

type Subscription = {
    id: number;
    plan_name: string;
    plan_price: string;
    duration_days: number;
    starts_at: string;
    ends_at: string;
    status: string;
};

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
    admin_notes?: string | null;
    submitted_at: string;
    reviewed_at?: string | null;
};

type BillingProps = {
    profile: {
        id: number;
        display_name: string;
        trial_started_at?: string | null;
        trial_ends_at?: string | null;
        is_on_trial: boolean;
        has_active_access: boolean;
        active_subscription?: Subscription | null;
    };
    plans: Plan[];
    paymentMethods: PaymentMethod[];
    payments: PaginatedData<Payment>;
};

function CoachBilling({ profile, plans, paymentMethods, payments }: BillingProps) {
    const { flash } = usePage<SharedData>().props;
    const { formatMoney, formatDate } = usePlatformFormat();
    const firstPlan = plans[0];
    const firstMethod = paymentMethods[0];
    const { data, setData, post, processing, errors, reset } = useForm({
        subscription_plan_id: firstPlan?.id.toString() ?? '',
        platform_payment_method_id: firstMethod?.id.toString() ?? '',
        amount: firstPlan?.price ?? '',
        reference_number: '',
        payer_name: '',
        notes: '',
        proof: null as File | null,
    });

    const selectedPlan = useMemo(() => plans.find((plan) => String(plan.id) === data.subscription_plan_id), [data.subscription_plan_id, plans]);
    const selectedMethod = useMemo(
        () => paymentMethods.find((method) => String(method.id) === data.platform_payment_method_id),
        [data.platform_payment_method_id, paymentMethods],
    );

    function selectPlan(planId: string) {
        const plan = plans.find((item) => String(item.id) === planId);
        setData('subscription_plan_id', planId);
        setData('amount', plan?.price ?? data.amount);
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        post(route('coach.billing.payments.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => reset('reference_number', 'payer_name', 'notes', 'proof'),
        });
    }

    return (
        <>
            <Head title="Billing" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {flash?.success && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                        {flash.success}
                    </div>
                )}

                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <BadgeDollarSign className="size-4" />
                        Coach subscription
                    </div>
                    <div className="mt-1 flex flex-col justify-between gap-3 md:flex-row md:items-end">
                        <div>
                            <h1 className="text-foreground text-2xl font-semibold tracking-normal">Billing</h1>
                            <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">{profile.display_name}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Badge variant={profile.has_active_access ? 'secondary' : 'destructive'}>
                                {profile.has_active_access ? 'Access active' : 'Access inactive'}
                            </Badge>
                            {profile.is_on_trial && <Badge variant="outline">Trial ends {formatDate(profile.trial_ends_at)}</Badge>}
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
                    <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-semibold">Plans</h2>
                                <p className="text-muted-foreground mt-1 text-sm">Choose a plan and submit payment proof.</p>
                            </div>
                            {profile.active_subscription && (
                                <Badge variant="secondary">Paid until {formatDate(profile.active_subscription.ends_at)}</Badge>
                            )}
                        </div>

                        <div className="mt-4 grid gap-3 md:grid-cols-3">
                            {plans.map((plan) => (
                                <button
                                    key={plan.id}
                                    type="button"
                                    onClick={() => selectPlan(String(plan.id))}
                                    className={`rounded-lg border p-4 text-left transition ${data.subscription_plan_id === String(plan.id) ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/60'}`}
                                >
                                    <p className="font-semibold">{plan.name}</p>
                                    <p className="mt-2 text-2xl font-semibold tracking-normal">{formatMoney(plan.price)}</p>
                                    <p className="text-muted-foreground mt-1 text-sm">{plan.duration_days} days</p>
                                    <p className="text-muted-foreground mt-3 line-clamp-3 text-sm leading-6">{plan.description}</p>
                                </button>
                            ))}
                        </div>

                        <form onSubmit={submit} className="mt-5 grid gap-4 rounded-lg border p-4 md:grid-cols-2">
                            <Field label="Plan" error={errors.subscription_plan_id}>
                                <select
                                    className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                    value={data.subscription_plan_id}
                                    onChange={(event) => selectPlan(event.target.value)}
                                    disabled={processing}
                                >
                                    {plans.map((plan) => (
                                        <option key={plan.id} value={plan.id}>
                                            {plan.name}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field label="Payment method" error={errors.platform_payment_method_id}>
                                <select
                                    className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                    value={data.platform_payment_method_id}
                                    onChange={(event) => setData('platform_payment_method_id', event.target.value)}
                                    disabled={processing}
                                >
                                    {paymentMethods.map((method) => (
                                        <option key={method.id} value={method.id}>
                                            {method.name}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field label="Amount paid" error={errors.amount}>
                                <Input
                                    type="number"
                                    step="0.01"
                                    min="1"
                                    value={data.amount}
                                    onChange={(event) => setData('amount', event.target.value)}
                                    disabled={processing}
                                />
                            </Field>
                            <Field label="Reference number" error={errors.reference_number}>
                                <Input
                                    value={data.reference_number}
                                    onChange={(event) => setData('reference_number', event.target.value)}
                                    disabled={processing}
                                />
                            </Field>
                            <Field label="Payer name" error={errors.payer_name}>
                                <Input
                                    value={data.payer_name}
                                    onChange={(event) => setData('payer_name', event.target.value)}
                                    disabled={processing}
                                />
                            </Field>
                            <Field label="Proof file" error={errors.proof}>
                                <label className="border-input bg-background flex h-10 cursor-pointer items-center justify-between gap-3 rounded-md border px-3 text-sm">
                                    <span className="text-muted-foreground truncate">{data.proof?.name ?? 'Choose file'}</span>
                                    <FileCheck2 className="size-4" />
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,application/pdf"
                                        className="sr-only"
                                        onChange={(event) => setData('proof', event.target.files?.[0] ?? null)}
                                        disabled={processing}
                                    />
                                </label>
                            </Field>
                            <div className="grid gap-2 md:col-span-2">
                                <Label>Notes</Label>
                                <textarea
                                    className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
                                    value={data.notes}
                                    onChange={(event) => setData('notes', event.target.value)}
                                    disabled={processing}
                                />
                                <InputError message={errors.notes || errors.payment} />
                            </div>
                            <div className="md:col-span-2">
                                <Button type="submit" disabled={processing || plans.length === 0 || paymentMethods.length === 0}>
                                    <ReceiptText />
                                    Submit proof
                                </Button>
                            </div>
                        </form>
                    </section>

                    <aside className="grid content-start gap-4">
                        <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                            <div className="text-muted-foreground flex items-center gap-2 text-sm">
                                <ShieldCheck className="size-4" />
                                Selected method
                            </div>
                            <h2 className="mt-2 text-base font-semibold">{selectedMethod?.name ?? 'No method available'}</h2>
                            <div className="text-muted-foreground mt-3 grid gap-2 text-sm">
                                {selectedMethod?.account_name && <p>{selectedMethod.account_name}</p>}
                                {selectedMethod?.account_number && <p>{selectedMethod.account_number}</p>}
                                {selectedMethod?.instructions && <p className="leading-6">{selectedMethod.instructions}</p>}
                            </div>
                            {selectedPlan && (
                                <Badge variant="outline" className="mt-4">
                                    {formatMoney(selectedPlan.price)} · {selectedPlan.duration_days} days
                                </Badge>
                            )}
                        </section>
                        <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                            <div className="text-muted-foreground flex items-center gap-2 text-sm">
                                <CalendarDays className="size-4" />
                                Current access
                            </div>
                            {profile.active_subscription ? (
                                <div className="mt-3 text-sm">
                                    <p className="font-medium">{profile.active_subscription.plan_name}</p>
                                    <p className="text-muted-foreground mt-1">
                                        {formatDate(profile.active_subscription.starts_at)} to {formatDate(profile.active_subscription.ends_at)}
                                    </p>
                                </div>
                            ) : (
                                <p className="text-muted-foreground mt-3 text-sm">No active paid subscription.</p>
                            )}
                        </section>
                    </aside>
                </div>

                <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border">
                    <div className="border-b p-4">
                        <h2 className="text-base font-semibold">Payment history</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[860px] text-sm">
                            <thead className="bg-muted/60 text-muted-foreground">
                                <tr className="border-b text-left">
                                    <th className="px-4 py-3 font-medium">Plan</th>
                                    <th className="px-4 py-3 font-medium">Amount</th>
                                    <th className="px-4 py-3 font-medium">Method</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Submitted</th>
                                    <th className="px-4 py-3 text-right font-medium">Proof</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.data.length === 0 && (
                                    <tr>
                                        <td className="text-muted-foreground px-4 py-8 text-center" colSpan={6}>
                                            No payment proofs submitted yet.
                                        </td>
                                    </tr>
                                )}
                                {payments.data.map((payment) => (
                                    <tr key={payment.id} className="border-b last:border-b-0">
                                        <td className="px-4 py-3">
                                            <p className="font-medium">{payment.plan_name}</p>
                                            <p className="text-muted-foreground text-xs">{payment.duration_days} days</p>
                                        </td>
                                        <td className="px-4 py-3">{formatMoney(payment.amount)}</td>
                                        <td className="px-4 py-3">{payment.payment_method_name ?? 'Manual payment'}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={payment.status} />
                                        </td>
                                        <td className="px-4 py-3">{formatDate(payment.submitted_at)}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Button asChild size="sm" variant="outline">
                                                <Link href={payment.proof_url}>Open</Link>
                                            </Button>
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

CoachBilling.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default CoachBilling;

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <div className="grid gap-2">
            <Label>{label}</Label>
            {children}
            <InputError message={error} />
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
