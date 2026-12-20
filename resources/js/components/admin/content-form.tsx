import { Panel, TextAreaField, TextField } from '@/components/admin/fields';
import { MediaField } from '@/components/admin/media-picker';
import { AdminPageHeader, adminTitle } from '@/components/admin/page-header';
import { StatusBadge, formatDateTime } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { type MediaValue, type PublishingValues } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, Eye, LoaderCircle, Trash2 } from 'lucide-react';
import { type FormEvent, type ReactNode, useRef, useState } from 'react';

/**
 * Props every admin content form receives from ContentResourceController.
 */
export type ContentFormProps<T> = {
    type: string;
    routeName: string;
    label: string;
    item: (T & PublishingValues & { id: number }) | null;
    defaults: T;
    publicUrl: string | null;
    can: { publish: boolean; delete: boolean };
};

/** Form fields that hold a MediaValue and the request key they submit as. */
const mediaKeys: Record<string, string> = {
    image: 'image_id',
    og_image: 'og_image_id',
    logo: 'logo_id',
    photo: 'photo_id',
};

/**
 * Converts picker values ({id,url,…}) to the ids the server validates.
 */
export function toPayload(data: Record<string, unknown>): Record<string, unknown> {
    const payload: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(data)) {
        if (key in mediaKeys) {
            payload[mediaKeys[key]] = (value as MediaValue | null)?.id ?? null;
        } else if (key === 'gallery') {
            payload.gallery_ids = ((value as MediaValue[]) ?? []).map((item) => item.id);
        } else {
            payload[key] = value;
        }
    }

    return payload;
}

/**
 * Shared editor shell: header, main fields, publishing sidebar, SEO, delete.
 * Pages pass their fields as a render function receiving the form.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type FormValues = Record<string, any>;

export function useContentForm({ item, defaults }: { item: (FormValues & Partial<PublishingValues>) | null; defaults: FormValues }) {
    return useForm<FormValues>({
        ...(item ?? defaults),
        status: item?.status ?? 'draft',
        published_at: item?.published_at ?? '',
    });
}

export type FormApi = ReturnType<typeof useContentForm>;

export function ContentForm({
    props,
    form,
    title,
    children,
    sidebar,
    seo = true,
    plural,
}: {
    props: ContentFormProps<FormValues>;
    form: FormApi;
    title: string;
    children: ReactNode;
    sidebar?: ReactNode;
    seo?: boolean;
    plural: string;
}) {
    const { item, routeName, type, label, can, publicUrl } = props;
    const intent = useRef<'draft' | 'published'>('draft');
    const [confirmDelete, setConfirmDelete] = useState(false);
    const { data, setData, processing, isDirty } = form;
    const errors = form.errors as Record<string, string>;
    const isScheduledDate = data.published_at && new Date(data.published_at) > new Date();

    function submit(status: 'draft' | 'published') {
        intent.current = status;
        form.transform((current) => toPayload({ ...current, status: intent.current }) as FormValues);

        const options = { preserveScroll: true };

        if (item) {
            form.put(route(`admin.${routeName}.update`, item.id), options);
        } else {
            form.post(route(`admin.${routeName}.store`), options);
        }
    }

    function onSubmit(event: FormEvent) {
        event.preventDefault();
        // Enter in a field keeps the current status.
        submit(item?.status === 'published' ? 'published' : 'draft');
    }

    const state = item?.state ?? 'draft';
    const isLive = item?.status === 'published';

    return (
        <>
            <Head title={adminTitle(title)} />
            <form onSubmit={onSubmit} className="flex flex-1 flex-col gap-6 p-4 md:p-6" noValidate>
                <AdminPageHeader
                    title={title}
                    description={
                        <Link href={route(`admin.${routeName}.index`)} className="inline-flex items-center gap-1 hover:underline">
                            <ArrowLeft className="size-3.5" aria-hidden="true" />
                            All {plural.toLowerCase()}
                        </Link>
                    }
                    actions={
                        item && (
                            <>
                                <Button asChild variant="outline">
                                    <a href={route('admin.preview', [type, item.id])} target="_blank" rel="noopener noreferrer">
                                        <Eye />
                                        Preview{isDirty ? ' (saved version)' : ''}
                                    </a>
                                </Button>
                                {publicUrl && (
                                    <Button asChild variant="ghost">
                                        <a href={publicUrl} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink />
                                            View live
                                        </a>
                                    </Button>
                                )}
                            </>
                        )
                    }
                />

                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="grid min-w-0 gap-6">
                        {children}
                        {seo && <SeoPanel form={form} />}
                    </div>

                    <aside className="grid gap-6 xl:sticky xl:top-4">
                        <Panel title="Publishing">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Status</span>
                                <StatusBadge state={state} />
                            </div>
                            <TextField
                                id="published_at"
                                type="datetime-local"
                                label="Publish date"
                                value={data.published_at}
                                onChange={(value) => setData('published_at', value)}
                                error={errors.published_at}
                                hint="Optional. Leave empty to publish immediately, or pick a future date to schedule."
                            />

                            <div className="grid gap-2">
                                {can.publish && (
                                    <Button type="button" disabled={processing} onClick={() => submit('published')}>
                                        {processing && intent.current === 'published' && <LoaderCircle className="animate-spin" />}
                                        {isLive ? 'Update' : isScheduledDate ? 'Schedule' : 'Publish'}
                                    </Button>
                                )}
                                {!isLive && (
                                    <Button type="button" variant="outline" disabled={processing} onClick={() => submit('draft')}>
                                        {processing && intent.current === 'draft' && <LoaderCircle className="animate-spin" />}
                                        Save draft
                                    </Button>
                                )}
                                {isLive && can.publish && item && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={processing}
                                        onClick={() => router.post(route('admin.content.unpublish', [type, item.id]), {}, { preserveScroll: true })}
                                    >
                                        Unpublish (back to draft)
                                    </Button>
                                )}
                            </div>

                            {item && (
                                <dl className="text-muted-foreground grid gap-1 text-xs">
                                    <div className="flex justify-between gap-2">
                                        <dt>Created</dt>
                                        <dd>{formatDateTime(item.created_at)}</dd>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                        <dt>Last updated</dt>
                                        <dd>{formatDateTime(item.updated_at)}</dd>
                                    </div>
                                    {item.updated_by && (
                                        <div className="flex justify-between gap-2">
                                            <dt>Updated by</dt>
                                            <dd>{item.updated_by}</dd>
                                        </div>
                                    )}
                                </dl>
                            )}
                        </Panel>

                        {sidebar}

                        {item && can.delete && (
                            <Button type="button" variant="destructive" onClick={() => setConfirmDelete(true)}>
                                <Trash2 />
                                Delete {label.toLowerCase()}
                            </Button>
                        )}
                    </aside>
                </div>
            </form>

            {item && (
                <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Delete this {label.toLowerCase()}?</DialogTitle>
                            <DialogDescription>This cannot be undone. It is removed from the website immediately.</DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
                                Cancel
                            </Button>
                            <Button variant="destructive" onClick={() => router.delete(route(`admin.${routeName}.destroy`, item.id))}>
                                Delete
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}

function SeoPanel({ form }: { form: FormApi }) {
    const { data, setData } = form;
    const errors = form.errors as Record<string, string>;

    if (!('meta_title' in data)) {
        return null;
    }

    return (
        <Panel title="Search and sharing" description="Optional. Defaults to the title, summary and main image.">
            <TextField
                id="meta_title"
                label="Page title for search engines"
                value={data.meta_title}
                onChange={(value) => setData('meta_title', value)}
                error={errors.meta_title}
                maxLength={120}
                hint={`${(data.meta_title ?? '').length}/60 characters recommended`}
            />
            <TextAreaField
                id="meta_description"
                label="Meta description"
                rows={3}
                value={data.meta_description}
                onChange={(value) => setData('meta_description', value)}
                error={errors.meta_description}
                maxLength={320}
                hint={`${(data.meta_description ?? '').length}/160 characters recommended`}
            />
            <MediaField
                label="Social sharing image"
                value={data.og_image ?? null}
                onChange={(value) => setData('og_image', value)}
                error={errors.og_image_id}
                hint="Recommended 1200 × 630 pixels."
            />
        </Panel>
    );
}
