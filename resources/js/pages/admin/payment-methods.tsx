import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Landmark, Pencil, Plus, Trash2 } from 'lucide-react';
import { FormEvent, ReactNode } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Payment methods', href: route('admin.payment-methods.index') },
];

type PaymentMethod = {
    id: number;
    name: string;
    slug: string;
    account_name: string;
    account_number: string;
    instructions?: string | null;
    is_active: boolean;
    sort_order: number;
    payments_count: number;
};

function AdminPaymentMethods({ paymentMethods }: { paymentMethods: PaymentMethod[] }) {
    const { flash } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Payment methods" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <Landmark className="size-4" />
                        Admin controls
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h1 className="text-foreground text-2xl font-semibold tracking-normal">Payment methods</h1>
                            <p className="text-muted-foreground mt-1 text-sm">Accounts coaches send subscription payments to.</p>
                        </div>
                        <MethodDialog
                            trigger={
                                <Button type="button">
                                    <Plus />
                                    New method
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
                                <th className="px-4 py-3">Method</th>
                                <th className="px-4 py-3">Account</th>
                                <th className="px-4 py-3">Payments</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paymentMethods.map((method) => (
                                <tr key={method.id} className="border-b last:border-0">
                                    <td className="px-4 py-3 align-top">
                                        <p className="font-medium">{method.name}</p>
                                        <p className="text-muted-foreground mt-1 text-xs">{method.instructions || method.slug}</p>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <p>{method.account_name}</p>
                                        <p className="text-muted-foreground mt-1 text-xs">{method.account_number}</p>
                                    </td>
                                    <td className="text-muted-foreground px-4 py-3 align-top text-xs">{method.payments_count}</td>
                                    <td className="px-4 py-3 align-top">
                                        <Badge variant={method.is_active ? 'secondary' : 'outline'}>{method.is_active ? 'Active' : 'Inactive'}</Badge>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <div className="flex justify-end gap-2">
                                            <MethodDialog
                                                method={method}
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
                                                disabled={method.payments_count > 0}
                                                onClick={() =>
                                                    router.delete(route('admin.payment-methods.destroy', method.id), { preserveScroll: true })
                                                }
                                            >
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {paymentMethods.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-muted-foreground px-4 py-8 text-center">
                                        No payment methods yet. Coaches cannot submit payment proofs until one is active.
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

AdminPaymentMethods.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default AdminPaymentMethods;

function MethodDialog({ method, trigger }: { method?: PaymentMethod; trigger: ReactNode }) {
    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: method?.name ?? '',
        slug: method?.slug ?? '',
        account_name: method?.account_name ?? '',
        account_number: method?.account_number ?? '',
        instructions: method?.instructions ?? '',
        is_active: method?.is_active ?? true,
        sort_order: method?.sort_order?.toString() ?? '0',
    });

    function submit(event: FormEvent) {
        event.preventDefault();

        if (method) {
            put(route('admin.payment-methods.update', method.id), { preserveScroll: true });
            return;
        }

        post(route('admin.payment-methods.store'), { preserveScroll: true, onSuccess: () => reset() });
    }

    return (
        <Dialog>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>{method ? 'Edit payment method' : 'New payment method'}</DialogTitle>
                    <DialogDescription>Shown to coaches with the account details they should transfer to.</DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Field label="Name" error={errors.name} hint="e.g. GCash, BPI Transfer.">
                            <Input value={data.name} onChange={(event) => setData('name', event.target.value)} disabled={processing} />
                        </Field>
                        <Field label="Slug" error={errors.slug} hint="Leave blank to generate from the name.">
                            <Input value={data.slug} onChange={(event) => setData('slug', event.target.value)} disabled={processing} />
                        </Field>
                        <Field label="Account name" error={errors.account_name}>
                            <Input
                                value={data.account_name}
                                onChange={(event) => setData('account_name', event.target.value)}
                                disabled={processing}
                            />
                        </Field>
                        <Field label="Account number" error={errors.account_number}>
                            <Input
                                value={data.account_number}
                                onChange={(event) => setData('account_number', event.target.value)}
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
                    <Field label="Instructions" error={errors.instructions}>
                        <textarea
                            className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
                            value={data.instructions ?? ''}
                            onChange={(event) => setData('instructions', event.target.value)}
                            disabled={processing}
                        />
                    </Field>
                    <InputError message={errors.payment_method} />
                    <DialogFooter>
                        <Button type="submit" disabled={processing}>
                            Save method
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
