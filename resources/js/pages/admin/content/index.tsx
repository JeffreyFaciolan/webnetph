import { contentTypes } from '@/components/admin/content-types';
import { AdminPageHeader, adminTitle } from '@/components/admin/page-header';
import { StatusBadge, formatDateTime } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { type PublicationState } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ExternalLink, Eye, ImageIcon, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

type Row = {
    id: number;
    title: string;
    status: PublicationState;
    published_at: string | null;
    updated_at: string | null;
    sort_order: number;
    public_url: string | null;
    thumbnail: string | null;
    meta?: string | null;
    featured?: boolean;
    can_delete: boolean;
};

type Props = {
    type: string;
    routeName: string;
    label: string;
    sortable: boolean;
    canCreate: boolean;
    items: Row[];
};

function ContentIndex({ type, routeName, label, sortable, canCreate, items }: Props) {
    const meta = contentTypes[type];
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState<'' | PublicationState>('');
    const [deleting, setDeleting] = useState<Row | null>(null);

    const visible = useMemo(
        () =>
            items.filter(
                (item) =>
                    (!status || item.status === status) && (!query || `${item.title} ${item.meta ?? ''}`.toLowerCase().includes(query.toLowerCase())),
            ),
        [items, query, status],
    );
    const canReorder = sortable && !query && !status;

    function move(index: number, offset: number) {
        const ids = items.map((item) => item.id);
        const [id] = ids.splice(index, 1);
        ids.splice(index + offset, 0, id);
        router.post(route('admin.content.reorder', type), { ids }, { preserveScroll: true });
    }

    return (
        <>
            <Head title={adminTitle(meta.plural)} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <AdminPageHeader
                    title={meta.plural}
                    description={meta.description}
                    actions={
                        canCreate && (
                            <Button asChild>
                                <Link href={route(`admin.${routeName}.create`)}>
                                    <Plus />
                                    {meta.newLabel}
                                </Link>
                            </Button>
                        )
                    }
                />

                <div className="flex flex-col gap-3 sm:flex-row">
                    <label className="sr-only" htmlFor="filter-q">
                        Search {meta.plural}
                    </label>
                    <Input
                        id="filter-q"
                        type="search"
                        placeholder="Search…"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        className="h-9 sm:max-w-xs"
                    />
                    <label className="sr-only" htmlFor="filter-status">
                        Filter by status
                    </label>
                    <select
                        id="filter-status"
                        value={status}
                        onChange={(event) => setStatus(event.target.value as '' | PublicationState)}
                        className="bg-input/50 h-9 rounded-2xl px-3 text-sm sm:w-44"
                    >
                        <option value="">All statuses</option>
                        <option value="published">Published</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="draft">Draft</option>
                    </select>
                    {sortable && !canReorder && <p className="text-muted-foreground self-center text-xs">Clear filters to reorder.</p>}
                </div>

                <div className="bg-card border-border overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <caption className="sr-only">{meta.plural}</caption>
                        <thead className="text-muted-foreground border-border border-b text-left text-xs uppercase">
                            <tr>
                                {sortable && (
                                    <th scope="col" className="w-20 px-3 py-3 font-medium">
                                        Order
                                    </th>
                                )}
                                <th scope="col" className="px-3 py-3 font-medium">
                                    {label}
                                </th>
                                <th scope="col" className="px-3 py-3 font-medium">
                                    Status
                                </th>
                                <th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                                    Updated
                                </th>
                                <th scope="col" className="px-3 py-3 text-right font-medium">
                                    <span className="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {visible.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-muted-foreground px-3 py-10 text-center">
                                        {items.length === 0 ? 'Nothing here yet.' : 'No matches.'}
                                    </td>
                                </tr>
                            )}
                            {visible.map((item) => {
                                const index = items.findIndex((entry) => entry.id === item.id);

                                return (
                                    <tr key={item.id} className="border-border border-b last:border-0">
                                        {sortable && (
                                            <td className="px-3 py-2">
                                                <div className="flex gap-1">
                                                    <Button
                                                        type="button"
                                                        size="icon-sm"
                                                        variant="ghost"
                                                        disabled={!canReorder || index === 0}
                                                        onClick={() => move(index, -1)}
                                                    >
                                                        <ArrowUp />
                                                        <span className="sr-only">Move {item.title} up</span>
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon-sm"
                                                        variant="ghost"
                                                        disabled={!canReorder || index === items.length - 1}
                                                        onClick={() => move(index, 1)}
                                                    >
                                                        <ArrowDown />
                                                        <span className="sr-only">Move {item.title} down</span>
                                                    </Button>
                                                </div>
                                            </td>
                                        )}
                                        <td className="px-3 py-2">
                                            <div className="flex items-center gap-3">
                                                {type !== 'pages' && (
                                                    <div className="bg-muted grid size-10 shrink-0 place-items-center overflow-hidden rounded-md">
                                                        {item.thumbnail ? (
                                                            <img src={item.thumbnail} alt="" className="h-full w-full object-cover" loading="lazy" />
                                                        ) : (
                                                            <ImageIcon className="text-muted-foreground size-4" aria-hidden="true" />
                                                        )}
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <Link href={route(`admin.${routeName}.edit`, item.id)} className="font-medium hover:underline">
                                                        {item.title}
                                                    </Link>
                                                    {item.featured && (
                                                        <span className="ml-2 inline-flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400">
                                                            <Star className="size-3 fill-current" aria-hidden="true" />
                                                            Featured
                                                        </span>
                                                    )}
                                                    {item.meta && <p className="text-muted-foreground truncate text-xs">{item.meta}</p>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2">
                                            <StatusBadge state={item.status} />
                                            {item.status === 'scheduled' && (
                                                <p className="text-muted-foreground mt-1 text-xs">{formatDateTime(item.published_at)}</p>
                                            )}
                                        </td>
                                        <td className="text-muted-foreground hidden px-3 py-2 text-xs md:table-cell">
                                            {formatDateTime(item.updated_at)}
                                        </td>
                                        <td className="px-3 py-2">
                                            <div className="flex justify-end gap-1">
                                                <Button asChild size="icon-sm" variant="ghost">
                                                    <Link href={route(`admin.${routeName}.edit`, item.id)}>
                                                        <Pencil />
                                                        <span className="sr-only">Edit {item.title}</span>
                                                    </Link>
                                                </Button>
                                                <Button asChild size="icon-sm" variant="ghost">
                                                    <a href={route('admin.preview', [type, item.id])} target="_blank" rel="noopener noreferrer">
                                                        <Eye />
                                                        <span className="sr-only">Preview {item.title}</span>
                                                    </a>
                                                </Button>
                                                {item.public_url && (
                                                    <Button asChild size="icon-sm" variant="ghost">
                                                        <a href={item.public_url} target="_blank" rel="noopener noreferrer">
                                                            <ExternalLink />
                                                            <span className="sr-only">View {item.title} on the website</span>
                                                        </a>
                                                    </Button>
                                                )}
                                                {item.status === 'draft' ? (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            router.post(route('admin.content.publish', [type, item.id]), {}, { preserveScroll: true })
                                                        }
                                                    >
                                                        Publish<span className="sr-only"> {item.title}</span>
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            router.post(
                                                                route('admin.content.unpublish', [type, item.id]),
                                                                {},
                                                                { preserveScroll: true },
                                                            )
                                                        }
                                                    >
                                                        Unpublish<span className="sr-only"> {item.title}</span>
                                                    </Button>
                                                )}
                                                {item.can_delete && (
                                                    <Button type="button" size="icon-sm" variant="ghost" onClick={() => setDeleting(item)}>
                                                        <Trash2 />
                                                        <span className="sr-only">Delete {item.title}</span>
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <Dialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete “{deleting?.title}”?</DialogTitle>
                        <DialogDescription>This cannot be undone. It is removed from the website immediately.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleting(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() =>
                                deleting &&
                                router.delete(route(`admin.${routeName}.destroy`, deleting.id), {
                                    preserveScroll: true,
                                    onFinish: () => setDeleting(null),
                                })
                            }
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

ContentIndex.layout = (page: React.ReactElement<Props>) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Dashboard', href: route('admin.dashboard') },
            { title: contentTypes[page.props.type]?.plural ?? 'Content', href: '#' },
        ]}
    >
        {page}
    </AppLayout>
);

export default ContentIndex;
