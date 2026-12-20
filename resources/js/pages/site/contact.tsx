import InputError from '@/components/input-error';
import { PageHeader, Section } from '@/components/site/section';
import { Seo } from '@/components/site/seo';
import { SocialLinks } from '@/components/site/social-links';
import { siteLayout } from '@/layouts/site-layout';
import { cn } from '@/lib/utils';
import { type Seo as SeoData, type SharedData } from '@/types';
import { Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Clock, ExternalLink, LoaderCircle, Mail, MapPin, Phone } from 'lucide-react';
import { type FormEvent, type ReactNode, useEffect, useRef } from 'react';

type ContactProps = {
    page: { title: string };
    sections: {
        hero?: { heading?: string | null; subheading?: string | null };
        details?: { heading?: string | null; intro?: string | null };
        form?: { heading?: string | null; intro?: string | null };
    };
    product: { id: number; title: string } | null;
    formToken: string;
    seo: SeoData;
};

const inputClass =
    'block w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 shadow-sm placeholder:text-neutral-400 focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/30 focus:outline-none aria-invalid:border-red-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white';

function Contact({ page, sections, product, formToken, seo }: ContactProps) {
    const { site, flash } = usePage<SharedData>().props;
    const statusRef = useRef<HTMLDivElement>(null);
    const { data, setData, post, processing, errors, reset, wasSuccessful } = useForm({
        name: '',
        email: '',
        phone: '',
        company: '',
        subject: product ? `Inquiry about ${product.title}` : '',
        message: '',
        product_id: (product?.id ?? null) as number | null,
        consent: false as boolean,
        website: '',
        form_token: formToken,
    });

    useEffect(() => {
        setData('form_token', formToken);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formToken]);

    useEffect(() => {
        if (wasSuccessful) {
            statusRef.current?.focus();
        }
    }, [wasSuccessful]);

    function submit(event: FormEvent) {
        event.preventDefault();
        post(route('inquiries.store'), {
            preserveScroll: true,
            onSuccess: () => reset('name', 'email', 'phone', 'company', 'subject', 'message', 'consent', 'product_id'),
        });
    }

    const { contact } = site;
    const privacyHref = route('pages.show', 'privacy-policy');

    return (
        <>
            <Seo seo={seo} />
            <PageHeader
                title={sections.hero?.heading || page.title}
                intro={sections.hero?.subheading}
                breadcrumbs={[{ label: 'Home', href: route('home') }, { label: 'Contact' }]}
            />

            <Section>
                <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
                    <section aria-labelledby="details-heading">
                        <h2 id="details-heading" className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                            {sections.details?.heading || 'Contact details'}
                        </h2>
                        {sections.details?.intro && <p className="mt-3 text-neutral-600 dark:text-neutral-300">{sections.details.intro}</p>}

                        <address className="mt-8 grid gap-6 not-italic">
                            {contact.email && (
                                <Detail icon={<Mail />} label="Email">
                                    <a href={`mailto:${contact.email}`} className="text-brand font-medium hover:underline">
                                        {contact.email}
                                    </a>
                                </Detail>
                            )}
                            {contact.phone && (
                                <Detail icon={<Phone />} label="Phone">
                                    <a href={`tel:${contact.phone.replace(/[^0-9+]/g, '')}`} className="text-brand font-medium hover:underline">
                                        {contact.phone}
                                    </a>
                                </Detail>
                            )}
                            {contact.address && (
                                <Detail icon={<MapPin />} label="Address">
                                    <span className="whitespace-pre-line">{contact.address}</span>
                                    {contact.map_url && (
                                        <a
                                            href={contact.map_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-brand mt-2 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                                        >
                                            View on map
                                            <ExternalLink className="size-4" aria-hidden="true" />
                                            <span className="sr-only"> (opens in a new tab)</span>
                                        </a>
                                    )}
                                </Detail>
                            )}
                            {contact.business_hours && (
                                <Detail icon={<Clock />} label="Business hours">
                                    {contact.business_hours}
                                </Detail>
                            )}
                        </address>

                        {site.social_links.length > 0 && (
                            <div className="mt-8">
                                <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">Follow us</h3>
                                <SocialLinks links={site.social_links} className="mt-3" />
                            </div>
                        )}
                    </section>

                    <section
                        id="inquiry"
                        aria-labelledby="form-heading"
                        className="scroll-mt-24 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8 dark:border-neutral-800 dark:bg-neutral-950"
                    >
                        <h2 id="form-heading" className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                            {sections.form?.heading || 'Send an inquiry'}
                        </h2>
                        {sections.form?.intro && <p className="mt-3 text-neutral-600 dark:text-neutral-300">{sections.form.intro}</p>}

                        <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="focus:outline-none">
                            {flash?.success && (
                                <p className="mt-6 flex items-start gap-3 rounded-lg bg-green-50 p-4 text-sm font-medium text-green-800 dark:bg-green-950/40 dark:text-green-200">
                                    <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                                    {flash.success}
                                </p>
                            )}
                        </div>

                        <form onSubmit={submit} className="mt-6 grid gap-5" noValidate>
                            {product && data.product_id && (
                                <p className="rounded-md bg-neutral-50 px-4 py-3 text-sm text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
                                    Regarding: <strong>{product.title}</strong>
                                </p>
                            )}

                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field id="name" label="Name" required error={errors.name}>
                                    <input
                                        id="name"
                                        autoComplete="name"
                                        required
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        aria-invalid={!!errors.name}
                                        aria-describedby={errors.name ? 'name-error' : undefined}
                                        className={inputClass}
                                    />
                                </Field>
                                <Field id="email" label="Email" required error={errors.email}>
                                    <input
                                        id="email"
                                        type="email"
                                        autoComplete="email"
                                        required
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        aria-invalid={!!errors.email}
                                        aria-describedby={errors.email ? 'email-error' : undefined}
                                        className={inputClass}
                                    />
                                </Field>
                                <Field id="phone" label="Phone" error={errors.phone}>
                                    <input
                                        id="phone"
                                        type="tel"
                                        autoComplete="tel"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        aria-invalid={!!errors.phone}
                                        aria-describedby={errors.phone ? 'phone-error' : undefined}
                                        className={inputClass}
                                    />
                                </Field>
                                <Field id="company" label="Company" error={errors.company}>
                                    <input
                                        id="company"
                                        autoComplete="organization"
                                        value={data.company}
                                        onChange={(e) => setData('company', e.target.value)}
                                        aria-invalid={!!errors.company}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <Field id="subject" label="Subject" error={errors.subject}>
                                <input
                                    id="subject"
                                    value={data.subject}
                                    onChange={(e) => setData('subject', e.target.value)}
                                    aria-invalid={!!errors.subject}
                                    className={inputClass}
                                />
                            </Field>

                            <Field id="message" label="Message" required error={errors.message}>
                                <textarea
                                    id="message"
                                    rows={6}
                                    required
                                    value={data.message}
                                    onChange={(e) => setData('message', e.target.value)}
                                    aria-invalid={!!errors.message}
                                    aria-describedby={errors.message ? 'message-error' : undefined}
                                    className={inputClass}
                                />
                            </Field>

                            {/* Honeypot: hidden from people and assistive technology. */}
                            <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                                <label htmlFor="website">Leave this field empty</label>
                                <input
                                    id="website"
                                    name="website"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={data.website}
                                    onChange={(e) => setData('website', e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-300">
                                    <input
                                        type="checkbox"
                                        checked={data.consent}
                                        onChange={(e) => setData('consent', e.target.checked)}
                                        aria-invalid={!!errors.consent}
                                        aria-describedby={errors.consent ? 'consent-error' : undefined}
                                        className="mt-0.5 size-4 rounded border-neutral-300 accent-[var(--brand)]"
                                    />
                                    <span>
                                        I agree that my details will be used to respond to this inquiry, as described in the{' '}
                                        <Link href={privacyHref} className="text-brand font-medium underline underline-offset-2">
                                            privacy policy
                                        </Link>
                                        .
                                    </span>
                                </label>
                                <InputError id="consent-error" message={errors.consent} className="mt-2" />
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-brand text-brand-foreground inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 font-semibold shadow-sm hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-60 sm:justify-self-start"
                            >
                                {processing && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
                                Send inquiry
                            </button>
                        </form>
                    </section>
                </div>
            </Section>
        </>
    );
}

function Field({ id, label, required, error, children }: { id: string; label: string; required?: boolean; error?: string; children: ReactNode }) {
    return (
        <div className="grid gap-1.5">
            <label htmlFor={id} className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                {label}
                {required ? (
                    <span className="text-red-600" aria-hidden="true">
                        {' '}
                        *
                    </span>
                ) : (
                    <span className="font-normal text-neutral-500"> (optional)</span>
                )}
            </label>
            {children}
            <InputError id={`${id}-error`} message={error} />
        </div>
    );
}

function Detail({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
    return (
        <div className="flex gap-4">
            <span className="bg-brand/10 text-brand grid size-10 shrink-0 place-items-center rounded-full [&_svg]:size-5" aria-hidden="true">
                {icon}
            </span>
            <div className={cn('flex flex-col text-neutral-700 dark:text-neutral-300')}>
                <span className="text-sm font-semibold text-neutral-950 dark:text-white">{label}</span>
                {children}
            </div>
        </div>
    );
}

Contact.layout = siteLayout;

export default Contact;
