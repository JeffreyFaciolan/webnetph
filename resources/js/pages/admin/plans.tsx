import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { usePlatformFormat } from '@/lib/platform-format';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { BadgeDollarSign, Pencil, Plus, Trash2 } from 'lucide-react';
import { FormEvent, ReactNode } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Plans', href: route('admin.plans.index') },
];

type Plan = {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    price: string;
    duration_days: number;
    is_active: boolean;
    sort_order: number;
    subscriptions_count: number;
    payments_count: number;
};

function AdminPlans({ plans }: { plans: Plan[] }) {
    const { flash } = usePage<SharedData>().props;
    const { formatMoney } = usePlatformFormat();

    return (
        <>
            <Head title="Subscription plans" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <BadgeDollarSign className="size-4" />
                        Admin controls
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h1 className="text-foreground text-2xl font-semibold tracking-normal">Subscription plans</h1>
                            <p className="text-muted-foreground mt-1 text-sm">Plans coaches can pay for to keep their profile published.</p>
                        </div>
                        <PlanDialog
                            trigger={
                                <Button type="button">
                                    <Plus />
                                    New plan
                                </Button>
                            }
                        />
                    </div>
                    {flash?.success && (
                        <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                            {flash.success}
                        </p>
                    )}
                </div>

                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="text-muted-foreground border-b text-left text-xs uppercase">
                            <tr>
                                <th className="px-4 py-3">Plan</th>
                                <th className="px-4 py-3">Price</th>
                                <th className="px-4 py-3">Duration</th>
                                <th className="px-4 py-3">Usage</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {plans.map((plan) => (
                                <tr key={plan.id} className="border-b last:border-0">
                                    <td className="px-4 py-3 align-top">
                                        <p className="font-medium">{plan.name}</p>
                                        <p className="text-muted-foreground mt-1 text-xs">{plan.description || plan.slug}</p>
                                    </td>
                                    <td className="px-4 py-3 align-top font-medium">{formatMoney(plan.price)}</td>
                                    <td className="px-4 py-3 align-top">{plan.duration_days} days</td>
                                    <td className="text-muted-foreground px-4 py-3 align-top text-xs">
                                        {plan.subscriptions_count} subscriptions
                                        <br />
                                        {plan.payments_count} payments
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <Badge variant={plan.is_active ? 'secondary' : 'outline'}>{plan.is_active ? 'Active' : 'Inactive'}</Badge>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <div className="flex justify-end gap-2">
                                            <PlanDialog
                                                plan={plan}
                                                trigger={
                                                    <Button type="button" size="sm" variant="outline">
                                                        <Pencil />
                                                        Edit
                                                    </Button>
                                                }
                                            />
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                disabled={plan.subscriptions_count > 0 || plan.payments_count > 0}
                                                onClick={() => router.delete(route('admin.plans.destroy', plan.id), { preserveScroll: true })}
                                            >
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {plans.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-muted-foreground px-4 py-8 text-center">
                                        No plans yet. Create one so coaches can subscribe.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}

AdminPlans.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default AdminPlans;

function PlanDialog({ plan, trigger }: { plan?: Plan; trigger: ReactNode }) {
    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: plan?.name ?? '',
        slug: plan?.slug ?? '',
        description: plan?.description ?? '',
        price: plan?.price ?? '',
        duration_days: plan?.duration_days?.toString() ?? '30',
        is_active: plan?.is_active ?? true,
        sort_order: plan?.sort_order?.toString() ?? '0',
    });

    function submit(event: FormEvent) {
        event.preventDefault();

        if (plan) {
            put(route('admin.plans.update', plan.id), { preserveScroll: true });
            return;
        }

        post(route('admin.plans.store'), { preserveScroll: true, onSuccess: () => reset() });
    }

    return (
        <Dialog>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>{plan ? 'Edit plan' : 'New plan'}</DialogTitle>
                    <DialogDescription>Coaches pick from active plans when submitting a payment proof.</DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Field label="Name" error={errors.name}>
                            <Input value={data.name} onChange={(event) => setData('name', event.target.value)} disabled={processing} />
                        </Field>
                        <Field label="Slug" error={errors.slug} hint="Leave blank to generate from the name.">
                            <Input value={data.slug} onChange={(event) => setData('slug', event.target.value)} disabled={processing} />
                        </Field>
                        <Field label="Price" error={errors.price}>
                            <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={data.price}
                                onChange={(event) => setData('price', event.target.value)}
                                disabled={processing}
                            />
                        </Field>
                        <Field label="Duration (days)" error={errors.duration_days}>
                            <Input
                                type="number"
                                min="1"
                                max="3650"
                                value={data.duration_days}
                                onChange={(event) => setData('duration_days', event.target.value)}
                                disabled={processing}
                            />
                        </Field>
                        <Field label="Sort order" error={errors.sort_order}>
                            <Input
                                type="number"
                                min="0"
                                value={data.sort_order}
                                onChange={(event) => setData('sort_order', event.target.value)}
                                disabled={processing}
                            />
                        </Field>
                        <label className="border-border mt-6 flex h-10 items-center gap-3 rounded-md border px-3 text-sm">
                            <Checkbox
                                checked={data.is_active}
                                onCheckedChange={(checked) => setData('is_active', checked === true)}
                                disabled={processing}
                            />
                            <span>Active</span>
                        </label>
                    </div>
                    <Field label="Description" error={errors.description}>
                        <textarea
                            className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
                            value={data.description ?? ''}
                            onChange={(event) => setData('description', event.target.value)}
                            disabled={processing}
                        />
                    </Field>
                    <InputError message={errors.plan} />
                    <DialogFooter>
                        <Button type="submit" disabled={processing}>
                            Save plan
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
    return (
        <div className="grid gap-2">
            <Label>{label}</Label>
            {children}
            {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
            <InputError message={error} />
        </div>
    );
}
