import { AdminPageHeader, adminTitle } from '@/components/admin/page-header';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type Paginated } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { AlertTriangle, Copy, LoaderCircle, Search, Trash2, Upload } from 'lucide-react';
import { type FormEvent, useState } from 'react';

type MediaItem = {
    id: number;
    url: string;
    thumb_url: string;
    name: string;
    alt: string | null;
    caption: string | null;
    width: number | null;
    height: number | null;
    size: number;
    mime_type: string;
    created_at: string | null;
    can_delete: boolean;
};

type Props = {
    media: Paginated<MediaItem>;
    filters: { q: string };
    limits: { max_kb: number; max_dimension: number; extensions: string[] };
};

function formatSize(bytes: number) {
    return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

function MediaLibrary({ media, filters, limits }: Props) {
    const [query, setQuery] = useState(filters.q);
    const [editing, setEditing] = useState<MediaItem | null>(null);
    const upload = useForm<{ file: File | null; alt_text: string }>({ file: null, alt_text: '' });
    const [inputKey, setInputKey] = useState(0);

    function submitUpload(event: FormEvent) {
        event.preventDefault();
        upload.post(route('admin.media.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                upload.reset();
                setInputKey((key) => key + 1);
            },
        });
    }

    return (
        <>
            <Head title={adminTitle('Media library')} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <AdminPageHeader
                    title="Media library"
                    description="Logos and images used across the website. Add alt text so screen-reader users know what each image shows."
                />

                <form
                    onSubmit={submitUpload}
                    className="bg-card border-border grid gap-4 rounded-xl border p-4 md:grid-cols-[1fr_1fr_auto] md:items-end"
                >
                    <div className="grid gap-1.5">
                        <Label htmlFor="upload-file">Image file</Label>
                        <input
                            key={inputKey}
                            id="upload-file"
                            type="file"
                            accept={limits.extensions.map((ext) => `.${ext}`).join(',')}
                            onChange={(event) => upload.setData('file', event.target.files?.[0] ?? null)}
                            aria-describedby="upload-limits"
                            className="file:bg-background text-sm file:mr-3 file:rounded-lg file:border file:px-3 file:py-1.5 file:text-sm"
                        />
                        <p id="upload-limits" className="text-muted-foreground text-xs">
                            {limits.extensions.join(', ').toUpperCase()} · up to {Math.round(limits.max_kb / 1024)} MB · max {limits.max_dimension}px
                            per side
                        </p>
                        <InputError message={upload.errors.file} />
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="upload-alt">Alt text</Label>
                        <Input
                            id="upload-alt"
                            value={upload.data.alt_text}
                            onChange={(event) => upload.setData('alt_text', event.target.value)}
                            placeholder="What the image shows"
                            className="h-9"
                        />
                        <InputError message={upload.errors.alt_text} />
                    </div>
                    <Button type="submit" disabled={!upload.data.file || upload.processing}>
                        {upload.processing ? <LoaderCircle className="animate-spin" /> : <Upload />}
                        Upload
                    </Button>
                </form>

                <form
                    role="search"
                    className="flex gap-2"
                    onSubmit={(event) => {
                        event.preventDefault();
                        router.get(route('admin.media.index'), query ? { q: query } : {}, { preserveState: true });
                    }}
                >
                    <Label htmlFor="media-q" className="sr-only">
                        Search media
                    </Label>
                    <Input
                        id="media-q"
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search by file name or alt text"
                        className="h-9 max-w-sm"
                    />
                    <Button type="submit" variant="outline">
                        <Search />
                        Search
                    </Button>
                </form>

                {media.data.length === 0 ? (
                    <p className="text-muted-foreground rounded-xl border border-dashed p-10 text-center text-sm">No images found.</p>
                ) : (
                    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                        {media.data.map((item) => (
                            <li key={item.id} className="bg-card border-border overflow-hidden rounded-xl border">
                                <button
                                    type="button"
                                    onClick={() => setEditing(item)}
                                    className="block w-full focus-visible:ring-2 focus-visible:outline-none"
                                >
                                    <img src={item.thumb_url} alt="" loading="lazy" className="bg-muted aspect-square w-full object-cover" />
                                    <span className="sr-only">Edit details for {item.name}</span>
                                </button>
                                <div className="grid gap-0.5 p-2">
                                    <p className="truncate text-xs font-medium" title={item.name}>
                                        {item.name}
                                    </p>
                                    {item.alt ? (
                                        <p className="text-muted-foreground truncate text-xs">{item.alt}</p>
                                    ) : (
                                        <p className="flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400">
                                            <AlertTriangle className="size-3" aria-hidden="true" /> Missing alt text
                                        </p>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                {media.last_page > 1 && (
                    <nav aria-label="Pagination" className="flex flex-wrap justify-center gap-1">
                        {media.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={index}
                                    href={link.url}
                                    preserveState
                                    aria-current={link.active ? 'page' : undefined}
                                    className={`rounded-md px-3 py-1.5 text-sm ${link.active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ) : (
                                <span
                                    key={index}
                                    className="text-muted-foreground px-3 py-1.5 text-sm"
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ),
                        )}
                    </nav>
                )}
            </div>

            {editing && <EditMediaDialog item={editing} onClose={() => setEditing(null)} />}
        </>
    );
}

function EditMediaDialog({ item, onClose }: { item: MediaItem; onClose: () => void }) {
    const form = useForm({ alt_text: item.alt ?? '', caption: item.caption ?? '' });
    const [confirming, setConfirming] = useState(false);

    function save(event: FormEvent) {
        event.preventDefault();
        form.put(route('admin.media.update', item.id), { preserveScroll: true, onSuccess: onClose });
    }

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Image details</DialogTitle>
                    <DialogDescription>
                        {item.name} · {item.width && item.height ? `${item.width}×${item.height}px · ` : ''}
                        {formatSize(item.size)}
                    </DialogDescription>
                </DialogHeader>
                <img src={item.url} alt="" className="bg-muted max-h-72 w-full rounded-lg object-contain" />
                <form onSubmit={save} className="grid gap-4">
                    <div className="grid gap-1.5">
                        <Label htmlFor="edit-alt">Alt text</Label>
                        <Input
                            id="edit-alt"
                            value={form.data.alt_text}
                            onChange={(event) => form.setData('alt_text', event.target.value)}
                            className="h-9"
                            aria-describedby="edit-alt-hint"
                        />
                        <p id="edit-alt-hint" className="text-muted-foreground text-xs">
                            Describe what the image shows. Leave empty only for purely decorative images.
                        </p>
                        <InputError message={form.errors.alt_text} />
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="edit-caption">Caption (optional)</Label>
                        <Input
                            id="edit-caption"
                            value={form.data.caption}
                            onChange={(event) => form.setData('caption', event.target.value)}
                            className="h-9"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <Input readOnly value={item.url} aria-label="Image URL" className="h-9 text-xs" />
                        <Button type="button" variant="outline" size="sm" onClick={() => navigator.clipboard?.writeText(item.url)}>
                            <Copy />
                            Copy URL
                        </Button>
                    </div>
                    <DialogFooter className="sm:justify-between">
                        {item.can_delete ? (
                            confirming ? (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    onClick={() => router.delete(route('admin.media.destroy', item.id), { preserveScroll: true, onSuccess: onClose })}
                                >
                                    Confirm delete
                                </Button>
                            ) : (
                                <Button type="button" variant="ghost" onClick={() => setConfirming(true)}>
                                    <Trash2 />
                                    Delete image
                                </Button>
                            )
                        ) : (
                            <span />
                        )}
                        <div className="flex gap-2">
                            <Button type="button" variant="outline" onClick={onClose}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                Save
                            </Button>
                        </div>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

MediaLibrary.layout = (page: React.ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Dashboard', href: route('admin.dashboard') },
            { title: 'Media library', href: route('admin.media.index') },
        ]}
    >
        {page}
    </AppLayout>
);

export default MediaLibrary;
