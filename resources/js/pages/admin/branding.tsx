import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData, type SiteBranding } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Image, Palette } from 'lucide-react';
import { FormEvent } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Branding', href: route('admin.branding.edit') },
];

type BrandingProps = {
    branding: SiteBranding;
};

function Branding({ branding }: BrandingProps) {
    const { flash } = usePage<SharedData>().props;
    const { data, setData, post, processing, errors } = useForm<{
        _method: string;
        site_name: string;
        tagline: string;
        primary_color: string;
        logo: File | null;
        favicon: File | null;
        hero_banner: File | null;
    }>({
        _method: 'put',
        site_name: branding.site_name,
        tagline: branding.tagline ?? '',
        primary_color: branding.primary_color,
        logo: null,
        favicon: null,
        hero_banner: null,
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        post(route('admin.branding.update'), {
            forceFormData: true,
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title="Branding" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <Palette className="size-4" />
                        Public identity
                    </div>
                    <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">Branding</h1>
                    {flash?.success && (
                        <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                            {flash.success}
                        </p>
                    )}
                </div>

                <form onSubmit={submit} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="Site name" error={errors.site_name}>
                                <Input value={data.site_name} onChange={(event) => setData('site_name', event.target.value)} />
                            </Field>
                            <Field label="Primary color" error={errors.primary_color}>
                                <div className="flex gap-2">
                                    <Input
                                        type="color"
                                        value={data.primary_color}
                                        onChange={(event) => setData('primary_color', event.target.value)}
                                        className="w-16 p-1"
                                    />
                                    <Input value={data.primary_color} onChange={(event) => setData('primary_color', event.target.value)} />
                                </div>
                            </Field>
                            <Field label="Tagline" error={errors.tagline} className="md:col-span-2">
                                <textarea
                                    className="bg-input/50 focus-visible:border-ring focus-visible:ring-ring/30 min-h-24 w-full rounded-2xl border border-transparent px-3 py-2 text-sm transition-[color,box-shadow] outline-none focus-visible:ring-3"
                                    value={data.tagline}
                                    onChange={(event) => setData('tagline', event.target.value)}
                                />
                            </Field>
                            <Field label="Logo" error={errors.logo}>
                                <Input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                    onChange={(event) => setData('logo', event.target.files?.[0] ?? null)}
                                />
                                <p className="text-muted-foreground text-xs">
                                    Recommended square image: 512 x 512 px. PNG, JPG, WebP, or SVG up to 2 MB.
                                </p>
                            </Field>
                            <Field label="Favicon" error={errors.favicon}>
                                <Input
                                    type="file"
                                    accept="image/png,image/svg+xml"
                                    onChange={(event) => setData('favicon', event.target.files?.[0] ?? null)}
                                />
                                <p className="text-muted-foreground text-xs">Recommended icon image: 64 x 64 px. PNG or SVG up to 1 MB.</p>
                            </Field>
                            <Field label="Home hero banner" error={errors.hero_banner} className="md:col-span-2">
                                <Input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(event) => setData('hero_banner', event.target.files?.[0] ?? null)}
                                />
                                <p className="text-muted-foreground text-xs">
                                    Recommended wide image: 1600 x 900 px or larger. JPG, PNG, or WebP up to 4 MB.
                                </p>
                            </Field>
                        </div>
                        <Button type="submit" disabled={processing} className="mt-5">
                            Save branding
                        </Button>
                    </section>

                    <aside className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-base font-semibold">Preview</h2>
                            <Badge variant="secondary">Public</Badge>
                        </div>
                        <div className="border-border mt-4 rounded-lg border p-4">
                            <div className="flex items-center gap-3">
                                <span
                                    className="grid size-12 place-items-center rounded-lg text-white"
                                    style={{ backgroundColor: data.primary_color }}
                                >
                                    {branding.logo_url ? (
                                        <img src={branding.logo_url} alt="" className="size-10 object-contain" />
                                    ) : (
                                        <Palette className="size-5" />
                                    )}
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate font-semibold">{data.site_name}</p>
                                    <p className="text-muted-foreground truncate text-sm">{data.tagline}</p>
                                </div>
                            </div>
                            <div className="mt-5 h-2 rounded-full" style={{ backgroundColor: data.primary_color }} />
                        </div>

                        <div className="border-border mt-4 overflow-hidden rounded-lg border">
                            {branding.hero_banner_url ? (
                                <img src={branding.hero_banner_url} alt="Home hero banner preview" className="aspect-video w-full object-cover" />
                            ) : (
                                <div className="bg-muted text-muted-foreground grid aspect-video place-items-center gap-2 text-center text-sm">
                                    <Image className="mx-auto size-6" />
                                    <span>No hero banner uploaded</span>
                                </div>
                            )}
                        </div>
                    </aside>
                </form>
            </div>
        </>
    );
}

Branding.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default Branding;

function Field({ label, error, className = '', children }: { label: string; error?: string; className?: string; children: React.ReactNode }) {
    return (
        <div className={`grid gap-2 ${className}`}>
            <Label>{label}</Label>
            {children}
            <InputError message={error} />
        </div>
    );
}
