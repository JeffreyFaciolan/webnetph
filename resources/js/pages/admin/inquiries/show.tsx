import { Panel, SelectField, TextAreaField } from '@/components/admin/fields';
import { AdminPageHeader, adminTitle } from '@/components/admin/page-header';
import { formatDateTime } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Mail, Trash2 } from 'lucide-react';
import { type FormEvent } from 'react';

type Props = {
    inquiry: {
        id: number;
        name: string;
        email: string;
        phone: string | null;
        company: string | null;
        subject: string | null;
        message: string;
        notes: string | null;
        source_url: string | null;
        ip_address: string | null;
        user_agent: string | null;
        status: string;
        product: { title: string; edit_url: string } | null;
        handler: string | null;
        created_at: string | null;
        updated_at: string | null;
    };
    statuses: { value: string; label: string }[];
    canDelete: boolean;
};

function InquiryShow({ inquiry, statuses, canDelete }: Props) {
    const form = useForm({ status: inquiry.status, notes: inquiry.notes ?? '' });

    function save(event: FormEvent) {
        event.preventDefault();
        form.put(route('admin.inquiries.update', inquiry.id), { preserveScroll: true });
    }

    const details = [
        {
            label: 'Email',
            value: (
                <a href={`mailto:${inquiry.email}`} className="text-primary hover:underline">
                    {inquiry.email}
                </a>
            ),
        },
        { label: 'Phone', value: inquiry.phone },
        { label: 'Company', value: inquiry.company },
        {
            label: 'About',
            value: inquiry.product && (
                <Link href={inquiry.product.edit_url} className="text-primary hover:underline">
                    {inquiry.product.title}
                </Link>
            ),
        },
        { label: 'Received', value: formatDateTime(inquiry.created_at) },
        { label: 'Sent from', value: inquiry.source_url },
    ].filter((detail) => detail.value);

    return (
        <>
            <Head title={adminTitle(`Inquiry from ${inquiry.name}`)} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <AdminPageHeader
                    title={inquiry.subject || `Inquiry from ${inquiry.name}`}
                    description={
                        <Link href={route('admin.inquiries.index')} className="inline-flex items-center gap-1 hover:underline">
                            <ArrowLeft className="size-3.5" aria-hidden="true" /> All inquiries
                        </Link>
                    }
                    actions={
                        <Button asChild>
                            <a href={`mailto:${inquiry.email}?subject=${encodeURIComponent(`Re: ${inquiry.subject || 'Your inquiry'}`)}`}>
                                <Mail />
                                Reply by email
                            </a>
                        </Button>
                    }
                />

                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
                    <Panel title={inquiry.name}>
                        <dl className="grid gap-3 text-sm sm:grid-cols-2">
                            {details.map((detail) => (
                                <div key={detail.label}>
                                    <dt className="text-muted-foreground text-xs">{detail.label}</dt>
                                    <dd className="break-words">{detail.value}</dd>
                                </div>
                            ))}
                        </dl>
                        <div>
                            <h3 className="text-muted-foreground mb-2 text-xs">Message</h3>
                            <p className="bg-muted/40 rounded-lg p-4 text-sm leading-6 whitespace-pre-wrap">{inquiry.message}</p>
                        </div>
                    </Panel>

                    <form onSubmit={save} className="grid gap-6">
                        <Panel title="Follow-up">
                            <SelectField
                                id="status"
                                label="Status"
                                options={statuses}
                                value={form.data.status}
                                onChange={(value) => form.setData('status', value)}
                                error={form.errors.status}
                            />
                            <TextAreaField
                                id="notes"
                                label="Internal notes"
                                rows={5}
                                value={form.data.notes}
                                onChange={(value) => form.setData('notes', value)}
                                error={form.errors.notes}
                                hint="Visible to staff only."
                            />
                            <Button type="submit" disabled={form.processing}>
                                Save
                            </Button>
                            {inquiry.handler && <p className="text-muted-foreground text-xs">Last handled by {inquiry.handler}</p>}
                        </Panel>
                        {canDelete && (
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={() =>
                                    window.confirm('Delete this inquiry permanently?') && router.delete(route('admin.inquiries.destroy', inquiry.id))
                                }
                            >
                                <Trash2 />
                                Delete inquiry
                            </Button>
                        )}
                    </form>
                </div>
            </div>
        </>
    );
}

InquiryShow.layout = (page: React.ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Dashboard', href: route('admin.dashboard') },
            { title: 'Inquiries', href: route('admin.inquiries.index') },
            { title: 'Inquiry', href: '#' },
        ]}
    >
        {page}
    </AppLayout>
);

export default InquiryShow;
