import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { type MediaValue } from '@/types';
import { ArrowLeft, ArrowRight, Check, ImageIcon, LoaderCircle, Search, Trash2, Upload } from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useId, useState } from 'react';

type LibraryItem = MediaValue & { thumb_url: string; width: number | null; height: number | null };

type BrowseResponse = { data: LibraryItem[]; current_page: number; last_page: number };

function csrfToken() {
    return document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
    const response = await fetch(url, {
        credentials: 'same-origin',
        ...init,
        headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'X-CSRF-TOKEN': csrfToken(), ...(init?.headers ?? {}) },
    });
    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
        const message = body?.errors ? Object.values(body.errors as Record<string, string[]>)[0]?.[0] : body?.message;
        throw new Error(message || 'Something went wrong. Please try again.');
    }

    return body as T;
}

/**
 * Browse the media library or upload a new image, then pick one (or several).
 */
export function MediaPickerDialog({
    open,
    onOpenChange,
    onSelect,
    multiple = false,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelect: (items: MediaValue[]) => void;
    multiple?: boolean;
}) {
    const ids = useId();
    const [query, setQuery] = useState('');
    const [items, setItems] = useState<LibraryItem[]>([]);
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [selected, setSelected] = useState<LibraryItem[]>([]);
    const [file, setFile] = useState<File | null>(null);
    const [alt, setAlt] = useState('');
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // Changing the key remounts the file input, clearing its selection.
    const [fileInputKey, setFileInputKey] = useState(0);

    const load = useCallback(async (nextPage: number, search: string) => {
        setLoading(true);
        setError(null);

        try {
            const url = `${route('admin.media.browse')}?${new URLSearchParams({ page: String(nextPage), q: search })}`;
            const response = await requestJson<BrowseResponse>(url);
            setItems(response.data);
            setPage(response.current_page);
            setLastPage(response.last_page);
        } catch (exception) {
            setError((exception as Error).message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (open) {
            setSelected([]);
            load(1, '');
        }
    }, [open, load]);

    function toggle(item: LibraryItem) {
        if (!multiple) {
            setSelected([item]);

            return;
        }

        setSelected((current) =>
            current.some((entry) => entry.id === item.id) ? current.filter((entry) => entry.id !== item.id) : [...current, item],
        );
    }

    async function upload(event: FormEvent) {
        event.preventDefault();

        if (!file) {
            return;
        }

        setUploading(true);
        setError(null);

        try {
            const body = new FormData();
            body.append('file', file);
            body.append('alt_text', alt);
            const item = await requestJson<LibraryItem>(route('admin.media.store'), { method: 'POST', body });
            setItems((current) => [item, ...current]);
            setSelected((current) => (multiple ? [...current, item] : [item]));
            setFile(null);
            setAlt('');
            setFileInputKey((key) => key + 1);
        } catch (exception) {
            setError((exception as Error).message);
        } finally {
            setUploading(false);
        }
    }

    function confirm() {
        onSelect(selected.map(({ id, url, alt, name }) => ({ id, url, alt, name })));
        onOpenChange(false);
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
                <DialogHeader>
                    <DialogTitle>{multiple ? 'Choose images' : 'Choose an image'}</DialogTitle>
                    <DialogDescription>Select from the media library or upload a new image (JPG, PNG, WebP or GIF).</DialogDescription>
                </DialogHeader>

                <form onSubmit={upload} className="bg-muted/40 grid gap-3 rounded-xl p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                    <div className="grid gap-1.5">
                        <Label htmlFor={`${ids}-file`}>Upload new image</Label>
                        <input
                            key={fileInputKey}
                            id={`${ids}-file`}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                            className="file:bg-background text-sm file:mr-3 file:rounded-lg file:border file:px-3 file:py-1.5 file:text-sm"
                        />
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor={`${ids}-alt`}>Alt text</Label>
                        <Input
                            id={`${ids}-alt`}
                            value={alt}
                            onChange={(event) => setAlt(event.target.value)}
                            placeholder="Describe the image for screen readers"
                            className="h-9"
                        />
                    </div>
                    <Button type="submit" disabled={!file || uploading}>
                        {uploading ? <LoaderCircle className="animate-spin" /> : <Upload />}
                        Upload
                    </Button>
                </form>

                <form
                    role="search"
                    onSubmit={(event) => {
                        event.preventDefault();
                        load(1, query);
                    }}
                    className="flex gap-2"
                >
                    <Label htmlFor={`${ids}-q`} className="sr-only">
                        Search media
                    </Label>
                    <Input
                        id={`${ids}-q`}
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search by file name or alt text"
                        className="h-9"
                    />
                    <Button type="submit" variant="outline">
                        <Search />
                        Search
                    </Button>
                </form>

                <InputError message={error ?? undefined} />

                <div aria-busy={loading} className="min-h-48">
                    {loading ? (
                        <div className="text-muted-foreground flex h-48 items-center justify-center gap-2 text-sm">
                            <LoaderCircle className="size-4 animate-spin" /> Loading…
                        </div>
                    ) : items.length === 0 ? (
                        <p className="text-muted-foreground flex h-48 items-center justify-center text-sm">No images yet. Upload one above.</p>
                    ) : (
                        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                            {items.map((item) => {
                                const isSelected = selected.some((entry) => entry.id === item.id);

                                return (
                                    <li key={item.id}>
                                        <button
                                            type="button"
                                            onClick={() => toggle(item)}
                                            aria-pressed={isSelected}
                                            className={cn(
                                                'relative block aspect-square w-full overflow-hidden rounded-lg border-2 bg-neutral-100 dark:bg-neutral-800',
                                                isSelected ? 'border-primary ring-primary/30 ring-2' : 'border-transparent hover:border-neutral-300',
                                            )}
                                        >
                                            <img src={item.thumb_url} alt="" loading="lazy" className="h-full w-full object-cover" />
                                            <span className="sr-only">{item.alt || item.name}</span>
                                            {isSelected && (
                                                <span className="bg-primary text-primary-foreground absolute top-1 right-1 grid size-5 place-items-center rounded-full">
                                                    <Check className="size-3" />
                                                </span>
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                {lastPage > 1 && (
                    <div className="flex items-center justify-center gap-2">
                        <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => load(page - 1, query)}>
                            Previous
                        </Button>
                        <span className="text-muted-foreground text-sm">
                            Page {page} of {lastPage}
                        </span>
                        <Button type="button" variant="outline" size="sm" disabled={page >= lastPage} onClick={() => load(page + 1, query)}>
                            Next
                        </Button>
                    </div>
                )}

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button type="button" onClick={confirm} disabled={selected.length === 0}>
                        {multiple && selected.length > 1 ? `Use ${selected.length} images` : 'Use image'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Single image field (featured image, logo, photo, OG image).
 */
export function MediaField({
    label,
    value,
    onChange,
    error,
    hint,
}: {
    label: string;
    value: MediaValue | null;
    onChange: (value: MediaValue | null) => void;
    error?: string;
    hint?: string;
}) {
    const [open, setOpen] = useState(false);
    const labelId = useId();

    return (
        <div className="grid gap-1.5" role="group" aria-labelledby={labelId}>
            <span id={labelId} className="text-sm leading-none font-medium">
                {label}
            </span>
            <div className="border-border flex items-center gap-4 rounded-xl border p-3">
                <div className="bg-muted grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg">
                    {value ? (
                        <img src={value.url} alt="" className="h-full w-full object-cover" />
                    ) : (
                        <ImageIcon className="text-muted-foreground size-6" aria-hidden="true" />
                    )}
                </div>
                <div className="grid min-w-0 gap-2">
                    {value && (
                        <p className="truncate text-xs">
                            {value.alt ? (
                                `Alt: ${value.alt}`
                            ) : (
                                <span className="text-amber-700 dark:text-amber-400">No alt text — add it in the Media library</span>
                            )}
                        </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                        <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
                            {value ? 'Replace' : 'Choose image'}
                        </Button>
                        {value && (
                            <Button type="button" size="sm" variant="ghost" onClick={() => onChange(null)}>
                                Remove
                            </Button>
                        )}
                    </div>
                </div>
            </div>
            {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
            <InputError message={error} />
            <MediaPickerDialog open={open} onOpenChange={setOpen} onSelect={(items) => onChange(items[0] ?? null)} />
        </div>
    );
}

/**
 * Ordered list of images.
 */
export function GalleryField({
    label,
    value,
    onChange,
    error,
}: {
    label: string;
    value: MediaValue[];
    onChange: (value: MediaValue[]) => void;
    error?: string;
}) {
    const [open, setOpen] = useState(false);
    const labelId = useId();

    function move(index: number, offset: number) {
        const next = [...value];
        const [item] = next.splice(index, 1);
        next.splice(index + offset, 0, item);
        onChange(next);
    }

    return (
        <div className="grid gap-1.5" role="group" aria-labelledby={labelId}>
            <span id={labelId} className="text-sm leading-none font-medium">
                {label}
            </span>
            {value.length > 0 && (
                <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {value.map((item, index) => (
                        <li key={item.id} className="border-border overflow-hidden rounded-lg border">
                            <img src={item.url} alt="" className="aspect-[4/3] w-full object-cover" />
                            <div className="flex items-center justify-between p-1">
                                <span className="sr-only">
                                    Image {index + 1}: {item.alt || item.name}
                                </span>
                                <Button type="button" size="icon-sm" variant="ghost" disabled={index === 0} onClick={() => move(index, -1)}>
                                    <ArrowLeft />
                                    <span className="sr-only">Move earlier</span>
                                </Button>
                                <Button
                                    type="button"
                                    size="icon-sm"
                                    variant="ghost"
                                    onClick={() => onChange(value.filter((entry) => entry.id !== item.id))}
                                >
                                    <Trash2 />
                                    <span className="sr-only">Remove from gallery</span>
                                </Button>
                                <Button
                                    type="button"
                                    size="icon-sm"
                                    variant="ghost"
                                    disabled={index === value.length - 1}
                                    onClick={() => move(index, 1)}
                                >
                                    <ArrowRight />
                                    <span className="sr-only">Move later</span>
                                </Button>
                            </div>
                        </li>
                    ))}
                </ol>
            )}
            <div>
                <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
                    <ImageIcon />
                    Add images
                </Button>
            </div>
            <InputError message={error} />
            <MediaPickerDialog
                open={open}
                multiple
                onOpenChange={setOpen}
                onSelect={(items) => onChange([...value, ...items.filter((item) => !value.some((entry) => entry.id === item.id))])}
            />
        </div>
    );
}
