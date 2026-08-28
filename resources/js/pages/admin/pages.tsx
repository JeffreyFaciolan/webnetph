import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type ContentPage, type SharedData } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { FileText } from 'lucide-react';
import { FormEvent } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Pages', href: route('admin.pages.index') },
];

type PagesProps = {
    pages: Required<Pick<ContentPage, 'id'>>[] & ContentPage[];
};

function Pages({ pages }: PagesProps) {
    const { flash } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Pages" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <FileText className="size-4" />
                        Public content
                    </div>
                    <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">Basic Pages</h1>
                    {flash?.success && (
                        <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                            {flash.success}
                        </p>
                    )}
                </div>

                <div className="grid gap-4">
                    {pages.map((page) => (
                        <ContentPageCard key={page.id} page={page} />
                    ))}
                </div>
            </div>
        </>
    );
}

Pages.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default Pages;

function ContentPageCard({ page }: { page: ContentPage & { id: number } }) {
    const { data, setData, put, processing, errors } = useForm({
        title: page.title,
        slug: page.slug,
        nav_label: page.nav_label ?? '',
        hero_title: page.hero_title ?? '',
        hero_subtitle: page.hero_subtitle ?? '',
        excerpt: page.excerpt ?? '',
        body: page.body ?? '',
        sort_order: page.sort_order ?? 0,
        is_published: page.is_published ?? false,
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        put(route('admin.pages.update', page.id), { preserveScroll: true });
    }

    return (
        <form onSubmit={submit} className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold tracking-normal">{page.title}</h2>
                        <Badge variant={data.is_published ? 'secondary' : 'outline'}>{data.is_published ? 'Published' : 'Draft'}</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1 text-sm">/{page.slug === 'home' ? '' : page.slug}</p>
                </div>
                <Button type="submit" disabled={processing} className="w-full md:w-auto">
                    Save page
                </Button>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
                <section className="grid content-start gap-4">
                    <Field label="Title" error={errors.title}>
                        <Input value={data.title} onChange={(event) => setData('title', event.target.value)} />
                    </Field>
                    <Field label="Slug" error={errors.slug}>
                        <Input value={data.slug} onChange={(event) => setData('slug', event.target.value)} />
                    </Field>
                    <Field label="Nav label" error={errors.nav_label}>
                        <Input value={data.nav_label} onChange={(event) => setData('nav_label', event.target.value)} />
                    </Field>
                    <Field label="Sort order" error={errors.sort_order}>
                        <Input
                            type="number"
                            min="0"
                            value={data.sort_order}
                            onChange={(event) => setData('sort_order', Number(event.target.value))}
                        />
                    </Field>
                    <label className="border-border flex items-center gap-3 rounded-lg border p-3 text-sm">
                        <Checkbox checked={data.is_published} onCheckedChange={(value) => setData('is_published', Boolean(value))} />
                        Published
                    </label>
                </section>

                <section className="grid gap-4">
                    <Field label="Hero title" error={errors.hero_title}>
                        <Input value={data.hero_title} onChange={(event) => setData('hero_title', event.target.value)} />
                    </Field>
                    <Field label="Hero subtitle" error={errors.hero_subtitle}>
                        <textarea
                            className="bg-input/50 focus-visible:border-ring focus-visible:ring-ring/30 min-h-24 w-full rounded-2xl border border-transparent px-3 py-2 text-sm transition-[color,box-shadow] outline-none focus-visible:ring-3"
                            value={data.hero_subtitle}
                            onChange={(event) => setData('hero_subtitle', event.target.value)}
                        />
                    </Field>
                    <Field label="Excerpt" error={errors.excerpt}>
                        <textarea
                            className="bg-input/50 focus-visible:border-ring focus-visible:ring-ring/30 min-h-24 w-full rounded-2xl border border-transparent px-3 py-2 text-sm transition-[color,box-shadow] outline-none focus-visible:ring-3"
                            value={data.excerpt}
                            onChange={(event) => setData('excerpt', event.target.value)}
                        />
                    </Field>
                    <Field label="Body" error={errors.body}>
                        <textarea
                            className="bg-input/50 focus-visible:border-ring focus-visible:ring-ring/30 min-h-44 w-full rounded-2xl border border-transparent px-3 py-2 text-sm transition-[color,box-shadow] outline-none focus-visible:ring-3"
                            value={data.body}
                            onChange={(event) => setData('body', event.target.value)}
                        />
                    </Field>
                </section>
            </div>
        </form>
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <div className="grid gap-2">
            <Label>{label}</Label>
            {children}
            <InputError message={error} />
        </div>
    );
}
