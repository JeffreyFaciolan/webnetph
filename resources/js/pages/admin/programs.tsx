import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type OjtProgram, type OjtProgramImage, type SharedData } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { BriefcaseBusiness, Image, Plus, Save, Trash2 } from 'lucide-react';
import { FormEvent } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'OJT Programs', href: route('admin.programs.index') },
];

type ProgramsProps = {
    programs: OjtProgram[];
    deliveryModes: string[];
};

const emptyProgram = {
    title: '',
    slug: '',
    summary: '',
    description: '',
    duration: '',
    delivery_mode: 'onsite',
    requirements: '',
    images: [] as File[],
    is_published: false,
};

type ProgramFormData = typeof emptyProgram & {
    _method?: string;
    primary_image_id?: string;
};

export default function Programs({ programs, deliveryModes }: ProgramsProps) {
    const { flash } = usePage<SharedData>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="OJT Programs" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <BriefcaseBusiness className="size-4" />
                        Program content
                    </div>
                    <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">OJT Program management</h1>
                    {flash?.success && (
                        <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                            {flash.success}
                        </p>
                    )}
                </div>

                <CreateProgramForm deliveryModes={deliveryModes} />

                <section className="grid gap-4">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="text-base font-semibold">Programs</h2>
                        <Badge variant="outline">{programs.length} total</Badge>
                    </div>
                    {programs.map((program) => (
                        <ProgramCard key={program.id} program={program} deliveryModes={deliveryModes} />
                    ))}
                    {programs.length === 0 && (
                        <div className="border-border text-muted-foreground rounded-lg border border-dashed p-6 text-sm">No OJT programs yet.</div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}

function CreateProgramForm({ deliveryModes }: { deliveryModes: string[] }) {
    const { data, setData, post, processing, errors, reset } = useForm({ ...emptyProgram });

    function setTitle(title: string) {
        setData('title', title);

        if (!data.slug) {
            setData('slug', slugify(title));
        }
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        post(route('admin.programs.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    }

    return (
        <form onSubmit={submit} className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
                <Plus className="size-4" />
                New OJT program
            </div>
            <ProgramFields data={data} setData={setData} errors={errors} deliveryModes={deliveryModes} onTitleChange={setTitle} />
            <Button type="submit" disabled={processing} className="mt-5 w-full md:w-auto">
                <Plus />
                Create program
            </Button>
        </form>
    );
}

function ProgramCard({ program, deliveryModes }: { program: OjtProgram; deliveryModes: string[] }) {
    const primaryImage = program.images?.find((image) => image.is_primary) ?? program.images?.[0];
    const { data, setData, post, processing, errors } = useForm<ProgramFormData>({
        _method: 'put',
        title: program.title,
        slug: program.slug,
        summary: program.summary ?? '',
        description: program.description ?? '',
        duration: program.duration ?? '',
        delivery_mode: program.delivery_mode,
        requirements: program.requirements ?? '',
        images: [],
        primary_image_id: primaryImage ? String(primaryImage.id) : '',
        is_published: program.is_published,
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        post(route('admin.programs.update', program.id), {
            forceFormData: true,
            preserveScroll: true,
        });
    }

    function deleteProgram() {
        if (!window.confirm(`Delete ${program.title}?`)) {
            return;
        }

        router.delete(route('admin.programs.destroy', program.id), { preserveScroll: true });
    }

    function deleteImage(image: OjtProgramImage) {
        if (!window.confirm('Delete this program image?')) {
            return;
        }

        router.delete(route('admin.programs.images.destroy', [program.id, image.id]), { preserveScroll: true });
    }

    return (
        <form onSubmit={submit} className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
            <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-start">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-semibold tracking-normal">{program.title}</h3>
                        <Badge variant={data.is_published ? 'secondary' : 'outline'}>{data.is_published ? 'Published' : 'Draft'}</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1 text-sm">/{program.slug}</p>
                    <p className="text-muted-foreground mt-2 text-xs">{program.inquiries_count ?? 0} inquiries</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {program.is_published && (
                        <Button asChild variant="outline" size="sm">
                            <Link href={route('programs.show', program.slug)} prefetch>
                                View public page
                            </Link>
                        </Button>
                    )}
                    <Button type="submit" disabled={processing} size="sm">
                        <Save />
                        Save
                    </Button>
                    <Button type="button" variant="destructive" size="sm" onClick={deleteProgram}>
                        <Trash2 />
                        Delete
                    </Button>
                </div>
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
                <ImageGallery
                    images={program.images ?? []}
                    fallbackImageUrl={program.image_url}
                    selectedId={data.primary_image_id ?? ''}
                    onSelect={(imageId) => setData('primary_image_id', imageId)}
                    onDelete={deleteImage}
                />
                <ProgramFields data={data} setData={setData} errors={errors} deliveryModes={deliveryModes} />
            </div>
        </form>
    );
}

function ProgramFields({
    data,
    setData,
    errors,
    deliveryModes,
    onTitleChange,
}: {
    data: ProgramFormData;
    setData: (key: keyof ProgramFormData, value: string | boolean | File[]) => void;
    errors: Partial<Record<keyof ProgramFormData | 'images.0', string>>;
    deliveryModes: string[];
    onTitleChange?: (title: string) => void;
}) {
    return (
        <div className="mt-4 grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
            <section className="grid content-start gap-4">
                <Field label="Title" error={errors.title}>
                    <Input
                        value={data.title}
                        onChange={(event) => (onTitleChange ? onTitleChange(event.target.value) : setData('title', event.target.value))}
                    />
                </Field>
                <Field label="Slug" error={errors.slug}>
                    <Input value={data.slug} onChange={(event) => setData('slug', slugify(event.target.value))} />
                </Field>
                <Field label="Duration" error={errors.duration}>
                    <Input value={data.duration} onChange={(event) => setData('duration', event.target.value)} placeholder="300 to 600 hours" />
                </Field>
                <Field label="Delivery mode" error={errors.delivery_mode}>
                    <Select value={data.delivery_mode} onValueChange={(value) => setData('delivery_mode', value)}>
                        <SelectTrigger className="w-full capitalize">
                            <SelectValue placeholder="Select mode" />
                        </SelectTrigger>
                        <SelectContent>
                            {deliveryModes.map((mode) => (
                                <SelectItem key={mode} value={mode} className="capitalize">
                                    {mode}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
                <Field label="Program images" error={errors.images ?? errors['images.0']}>
                    <Input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) => setData('images', Array.from(event.target.files ?? []))}
                    />
                    <p className="text-muted-foreground text-xs">
                        Recommended carousel images: 1200 x 675 px (16:9). Upload up to 8 JPG, PNG, or WebP files, 4 MB each.
                    </p>
                </Field>
                <label className="border-border flex items-center gap-3 rounded-lg border p-3 text-sm">
                    <Checkbox checked={data.is_published} onCheckedChange={(value) => setData('is_published', Boolean(value))} />
                    Published
                </label>
            </section>

            <section className="grid gap-4">
                <Field label="Summary" error={errors.summary}>
                    <textarea
                        className="bg-input/50 focus-visible:border-ring focus-visible:ring-ring/30 min-h-24 w-full rounded-2xl border border-transparent px-3 py-2 text-sm transition-[color,box-shadow] outline-none focus-visible:ring-3"
                        value={data.summary}
                        onChange={(event) => setData('summary', event.target.value)}
                    />
                </Field>
                <Field label="Description" error={errors.description}>
                    <textarea
                        className="bg-input/50 focus-visible:border-ring focus-visible:ring-ring/30 min-h-36 w-full rounded-2xl border border-transparent px-3 py-2 text-sm transition-[color,box-shadow] outline-none focus-visible:ring-3"
                        value={data.description}
                        onChange={(event) => setData('description', event.target.value)}
                    />
                </Field>
                <Field label="Requirements" error={errors.requirements}>
                    <textarea
                        className="bg-input/50 focus-visible:border-ring focus-visible:ring-ring/30 min-h-28 w-full rounded-2xl border border-transparent px-3 py-2 text-sm transition-[color,box-shadow] outline-none focus-visible:ring-3"
                        value={data.requirements}
                        onChange={(event) => setData('requirements', event.target.value)}
                    />
                </Field>
            </section>
        </div>
    );
}

function ImageGallery({
    images,
    fallbackImageUrl,
    selectedId,
    onSelect,
    onDelete,
}: {
    images: OjtProgramImage[];
    fallbackImageUrl?: string | null;
    selectedId: string;
    onSelect: (imageId: string) => void;
    onDelete: (image: OjtProgramImage) => void;
}) {
    if (images.length === 0) {
        return (
            <div className="border-border bg-muted overflow-hidden rounded-lg border">
                {fallbackImageUrl ? (
                    <img src={fallbackImageUrl} alt="Program fallback" className="aspect-video w-full object-cover" />
                ) : (
                    <div className="text-muted-foreground grid aspect-video place-items-center gap-2 p-4 text-center text-sm">
                        <Image className="mx-auto size-6" />
                        <span>No images uploaded</span>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="grid gap-3">
            <div className="text-sm font-medium">Gallery</div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                {images.map((image) => (
                    <div key={image.id} className="border-border bg-background overflow-hidden rounded-lg border">
                        <img src={image.image_url ?? ''} alt="Program gallery" className="aspect-video w-full object-cover" />
                        <div className="flex items-center justify-between gap-2 p-2">
                            <label className="flex items-center gap-2 text-xs">
                                <input
                                    type="radio"
                                    name={`primary-image-${image.ojt_program_id}`}
                                    checked={selectedId === String(image.id)}
                                    onChange={() => onSelect(String(image.id))}
                                />
                                Main
                            </label>
                            <Button type="button" variant="ghost" size="icon-sm" onClick={() => onDelete(image)}>
                                <Trash2 />
                                <span className="sr-only">Delete image</span>
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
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

function slugify(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
