import InputError from '@/components/input-error';
import { SiteFooter, SiteHeader } from '@/components/public/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type ContentPage, type OjtProgramImage, type SharedData, type SiteBranding } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Clock, ImageIcon, MapPin } from 'lucide-react';
import { FormEvent, useState } from 'react';

type Program = {
    id: number;
    title: string;
    slug: string;
    summary?: string | null;
    description?: string | null;
    duration?: string | null;
    delivery_mode: string;
    requirements?: string | null;
    image_url?: string | null;
    images?: OjtProgramImage[];
};

type ShowProps = {
    branding: SiteBranding;
    navPages: ContentPage[];
    program: Program;
};

export default function Show({ branding, navPages, program }: ShowProps) {
    const { flash } = usePage<SharedData>().props;

    return (
        <>
            <Head title={program.title}>{branding.favicon_url && <link rel="icon" href={branding.favicon_url} />}</Head>
            <div className="min-h-screen bg-neutral-50 text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
                <SiteHeader branding={branding} navPages={navPages} />

                <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:px-8">
                    <section className="overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                        <ProgramImageCarousel program={program} color={branding.primary_color} />
                        <div className="p-6">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="secondary" className="capitalize">
                                    <MapPin className="size-3" />
                                    {program.delivery_mode}
                                </Badge>
                                {program.duration && (
                                    <Badge variant="outline">
                                        <Clock className="size-3" />
                                        {program.duration}
                                    </Badge>
                                )}
                            </div>
                            <h1 className="mt-5 text-3xl font-semibold tracking-normal sm:text-4xl">{program.title}</h1>
                            <p className="mt-4 text-base leading-7 text-neutral-600 dark:text-neutral-300">{program.summary}</p>

                            <div className="mt-8 grid gap-5 text-sm leading-7 text-neutral-700 dark:text-neutral-300">
                                {program.description && (
                                    <section>
                                        <h2 className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Program details</h2>
                                        <p className="mt-2 whitespace-pre-line">{program.description}</p>
                                    </section>
                                )}
                                {program.requirements && (
                                    <section>
                                        <h2 className="text-base font-semibold text-neutral-950 dark:text-neutral-50">Requirements</h2>
                                        <p className="mt-2 whitespace-pre-line">{program.requirements}</p>
                                    </section>
                                )}
                            </div>
                        </div>
                    </section>

                    <aside className="rounded-lg border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
                        <h2 className="text-xl font-semibold tracking-normal">Send inquiry</h2>
                        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">Your message will be recorded for the CMS team.</p>
                        {flash?.success && (
                            <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                                {flash.success}
                            </p>
                        )}
                        <ProgramInquiryForm programId={program.id} color={branding.primary_color} />
                    </aside>
                </main>

                <SiteFooter branding={branding} navPages={navPages} />
            </div>
        </>
    );
}

function ProgramImageCarousel({ program, color }: { program: Program; color: string }) {
    const slides = program.images?.length
        ? program.images
        : program.image_url
          ? [
                {
                    id: 0,
                    ojt_program_id: program.id,
                    path: '',
                    image_url: program.image_url,
                    is_primary: true,
                    sort_order: 0,
                },
            ]
          : [];
    const [activeIndex, setActiveIndex] = useState(0);
    const activeSlide = slides[activeIndex];

    function move(offset: number) {
        setActiveIndex((current) => (current + offset + slides.length) % slides.length);
    }

    if (!activeSlide) {
        return (
            <div className="grid aspect-[16/7] place-items-center bg-neutral-100 text-neutral-500 dark:bg-neutral-900 dark:text-neutral-400">
                <div className="grid gap-2 text-center text-sm">
                    <ImageIcon className="mx-auto size-8" />
                    No program images uploaded
                </div>
            </div>
        );
    }

    return (
        <div className="bg-neutral-100 dark:bg-neutral-950">
            <div className="relative">
                <img src={activeSlide.image_url ?? ''} alt={program.title} className="aspect-[16/7] w-full object-cover" />
                {slides.length > 1 && (
                    <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
                        <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            onClick={() => move(-1)}
                            aria-label="Previous image"
                            className="bg-white/90 shadow-sm hover:bg-white dark:bg-neutral-950/80 dark:hover:bg-neutral-950"
                        >
                            <ChevronLeft />
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            onClick={() => move(1)}
                            aria-label="Next image"
                            className="bg-white/90 shadow-sm hover:bg-white dark:bg-neutral-950/80 dark:hover:bg-neutral-950"
                        >
                            <ChevronRight />
                        </Button>
                    </div>
                )}
            </div>
            {slides.length > 1 && (
                <div className="flex gap-2 overflow-x-auto border-t border-neutral-200 p-3 dark:border-neutral-800">
                    {slides.map((slide, index) => (
                        <button
                            key={slide.id}
                            type="button"
                            onClick={() => setActiveIndex(index)}
                            className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md border border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900"
                            aria-label={`Show image ${index + 1}`}
                        >
                            <img src={slide.image_url ?? ''} alt="" className="h-full w-full object-cover" />
                            {index === activeIndex && <span className="absolute inset-x-0 bottom-0 h-1" style={{ backgroundColor: color }} />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

function ProgramInquiryForm({ programId, color }: { programId: number; color: string }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        ojt_program_id: programId,
        full_name: '',
        email: '',
        phone: '',
        school: '',
        course: '',
        year_level: '',
        message: '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        post(route('inquiries.store'), {
            preserveScroll: true,
            onSuccess: () => reset('full_name', 'email', 'phone', 'school', 'course', 'year_level', 'message'),
        });
    }

    return (
        <form onSubmit={submit} className="mt-5 grid gap-4">
            <Field label="Full name" error={errors.full_name}>
                <Input value={data.full_name} onChange={(event) => setData('full_name', event.target.value)} />
            </Field>
            <Field label="Email" error={errors.email}>
                <Input type="email" value={data.email} onChange={(event) => setData('email', event.target.value)} />
            </Field>
            <Field label="Phone" error={errors.phone}>
                <Input value={data.phone} onChange={(event) => setData('phone', event.target.value)} />
            </Field>
            <Field label="School" error={errors.school}>
                <Input value={data.school} onChange={(event) => setData('school', event.target.value)} />
            </Field>
            <Field label="Course" error={errors.course}>
                <Input value={data.course} onChange={(event) => setData('course', event.target.value)} />
            </Field>
            <Field label="Year level" error={errors.year_level}>
                <Input value={data.year_level} onChange={(event) => setData('year_level', event.target.value)} />
            </Field>
            <Field label="Message" error={errors.message}>
                <textarea
                    className="bg-input/50 focus-visible:border-ring focus-visible:ring-ring/30 min-h-28 w-full rounded-2xl border border-transparent px-3 py-2 text-sm transition-[color,box-shadow] outline-none focus-visible:ring-3"
                    value={data.message}
                    onChange={(event) => setData('message', event.target.value)}
                />
            </Field>
            <Button type="submit" disabled={processing} style={{ backgroundColor: color }}>
                Submit inquiry
            </Button>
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
