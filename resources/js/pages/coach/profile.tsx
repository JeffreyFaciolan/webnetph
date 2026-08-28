import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePhilippineLocations, type LocationOption } from '@/hooks/use-philippine-locations';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { CalendarDays, Download, Dumbbell, ExternalLink, Eye, EyeOff, Plus, QrCode, Save, Trash2, Upload } from 'lucide-react';
import { toDataURL } from 'qrcode';
import { FormEventHandler, ReactNode, useEffect, useState } from 'react';

type LocationSelection = {
    location: string;
    location_province_code: string;
    location_province: string;
    location_city_code: string;
    location_city: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: route('dashboard'),
    },
    {
        title: 'Coach Profile',
        href: route('coach.profile.edit'),
    },
];

type Sport = {
    id: number;
    name: string;
    slug: string;
};

type CoachService = {
    id?: number;
    name: string;
    description?: string | null;
    duration_minutes: number | string;
    price: number | string;
    is_active: boolean;
};

type CoachContactType = 'phone' | 'messenger' | 'whatsapp' | 'facebook' | 'instagram' | 'website' | 'other';

type CoachContact = {
    id?: number;
    type: CoachContactType;
    label?: string | null;
    value: string;
    is_visible: boolean;
};

const CONTACT_TYPES: { value: CoachContactType; label: string; placeholder: string }[] = [
    { value: 'phone', label: 'Phone', placeholder: '0917 000 0000' },
    { value: 'messenger', label: 'Messenger', placeholder: 'm.me/yourname or username' },
    { value: 'whatsapp', label: 'WhatsApp / Viber', placeholder: '+63 917 000 0000' },
    { value: 'facebook', label: 'Facebook page', placeholder: 'https://facebook.com/...' },
    { value: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/...' },
    { value: 'website', label: 'Website', placeholder: 'https://...' },
    { value: 'other', label: 'Other', placeholder: 'https://... or a handle' },
];

type CoachProfile = {
    id: number;
    display_name: string;
    slug?: string | null;
    headline?: string | null;
    bio?: string | null;
    location?: string | null;
    location_province_code?: string | null;
    location_province?: string | null;
    location_city_code?: string | null;
    location_city?: string | null;
    booking_mode?: string | null;
    years_experience?: number | null;
    accepts_online_sessions: boolean;
    profile_photo_url?: string | null;
    status: string;
    trial_started_at?: string | null;
    trial_ends_at?: string | null;
    published_at?: string | null;
    sports: Sport[];
    services: CoachService[];
    contacts: CoachContact[];
};

type ProfileForm = {
    display_name: string;
    slug: string;
    headline: string;
    bio: string;
    location: string;
    location_province_code: string;
    location_province: string;
    location_city_code: string;
    location_city: string;
    booking_mode: string;
    years_experience: string;
    accepts_online_sessions: boolean;
    profile_photo: File | null;
    sport_ids: number[];
    services: CoachService[];
    contacts: CoachContact[];
    publish: boolean;
    _method?: string;
};

function CoachProfilePage({ profile, sports, completionIssues }: { profile: CoachProfile; sports: Sport[]; completionIssues: string[] }) {
    const initialServices = profile.services.length > 0 ? profile.services : [emptyService()];
    const initialContacts = profile.contacts.length > 0 ? profile.contacts : [emptyContact()];
    const { data, setData, post, processing, errors, transform } = useForm<ProfileForm>({
        display_name: profile.display_name ?? '',
        slug: profile.slug ?? '',
        headline: profile.headline ?? '',
        bio: profile.bio ?? '',
        location: profile.location ?? '',
        location_province_code: profile.location_province_code ?? '',
        location_province: profile.location_province ?? '',
        location_city_code: profile.location_city_code ?? '',
        location_city: profile.location_city ?? '',
        booking_mode: profile.booking_mode ?? 'contact',
        years_experience: profile.years_experience?.toString() ?? '',
        accepts_online_sessions: profile.accepts_online_sessions ?? false,
        profile_photo: null,
        sport_ids: profile.sports.map((sport) => sport.id),
        services: initialServices.map((service) => ({
            id: service.id,
            name: service.name ?? '',
            description: service.description ?? '',
            duration_minutes: service.duration_minutes ?? '',
            price: service.price ?? '',
            is_active: service.is_active ?? true,
        })),
        contacts: initialContacts.map((contact) => ({
            id: contact.id,
            type: contact.type,
            label: contact.label ?? '',
            value: contact.value ?? '',
            is_visible: contact.is_visible ?? true,
        })),
        publish: profile.status === 'published',
    });

    const save = (publish: boolean) => {
        transform((current) => ({ ...current, publish, _method: 'put' }));

        post(route('coach.profile.update'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        save(false);
    };

    const toggleSport = (sportId: number) => {
        setData('sport_ids', data.sport_ids.includes(sportId) ? data.sport_ids.filter((id) => id !== sportId) : [...data.sport_ids, sportId]);
    };

    const updateService = (index: number, field: keyof CoachService, value: string | boolean) => {
        setData(
            'services',
            data.services.map((service, serviceIndex) => (serviceIndex === index ? { ...service, [field]: value } : service)),
        );
    };

    const removeService = (index: number) => {
        const nextServices = data.services.filter((_, serviceIndex) => serviceIndex !== index);
        setData('services', nextServices.length > 0 ? nextServices : [emptyService()]);
    };

    const updateContact = (index: number, field: keyof CoachContact, value: string | boolean) => {
        setData(
            'contacts',
            data.contacts.map((contact, contactIndex) => (contactIndex === index ? { ...contact, [field]: value } : contact)),
        );
    };

    const removeContact = (index: number) => {
        const nextContacts = data.contacts.filter((_, contactIndex) => contactIndex !== index);
        setData('contacts', nextContacts.length > 0 ? nextContacts : [emptyContact()]);
    };

    return (
        <>
            <Head title="Coach Profile" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                        <div>
                            <div className="text-muted-foreground flex items-center gap-2 text-sm">
                                <Dumbbell className="size-4" />
                                Coach profile
                            </div>
                            <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">{profile.display_name}</h1>
                            <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">{profile.headline ?? 'Draft profile'}</p>
                        </div>
                        <div className="flex flex-col items-start gap-2 md:items-end">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="secondary" className="w-fit capitalize">
                                    {profile.status}
                                </Badge>
                                <Badge variant="outline">Trial ends {formatDate(profile.trial_ends_at)}</Badge>
                            </div>
                            <PublicPageActions profile={profile} />
                        </div>
                    </div>
                </div>

                <form className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]" onSubmit={submit}>
                    <div className="flex flex-col gap-4">
                        <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                            <h2 className="text-base font-semibold">Profile Details</h2>
                            <div className="mt-4 grid gap-4 md:grid-cols-2">
                                <Field label="Display name" error={errors.display_name}>
                                    <Input
                                        value={data.display_name}
                                        onChange={(event) => setData('display_name', event.target.value)}
                                        disabled={processing}
                                    />
                                </Field>
                                <Field label="Public slug" error={errors.slug}>
                                    <Input
                                        value={data.slug}
                                        onChange={(event) => setData('slug', event.target.value)}
                                        disabled={processing}
                                        placeholder="Auto-generated from your name"
                                    />
                                    <p className="text-muted-foreground text-xs">
                                        Leave blank to auto-generate one from your display name. Only edit this if you want a custom link.
                                    </p>
                                </Field>
                                <Field label="Headline" error={errors.headline} className="md:col-span-2">
                                    <Input
                                        value={data.headline}
                                        onChange={(event) => setData('headline', event.target.value)}
                                        disabled={processing}
                                        maxLength={140}
                                        placeholder="e.g. Certified strength and conditioning coach for youth athletes"
                                    />
                                </Field>
                                <Field label="Location" error={errors.location}>
                                    <LocationFields
                                        value={data.location}
                                        provinceCode={data.location_province_code}
                                        cityCode={data.location_city_code}
                                        onChange={(selection) => setData((current) => ({ ...current, ...selection }))}
                                        disabled={processing}
                                    />
                                </Field>
                                <Field label="Years experience" error={errors.years_experience}>
                                    <Input
                                        type="number"
                                        min="0"
                                        max="80"
                                        value={data.years_experience}
                                        onChange={(event) => setData('years_experience', event.target.value)}
                                        disabled={processing}
                                    />
                                </Field>
                                <Field label="Profile photo" error={errors.profile_photo}>
                                    <label className="border-border flex h-10 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm">
                                        <Upload className="text-muted-foreground size-4" />
                                        <span className="text-muted-foreground truncate">{data.profile_photo?.name ?? 'Choose image'}</span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="sr-only"
                                            onChange={(event) => setData('profile_photo', event.target.files?.[0] ?? null)}
                                            disabled={processing}
                                        />
                                    </label>
                                </Field>
                                <Field label="Bio" error={errors.bio} className="md:col-span-2">
                                    <textarea
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-32 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                        value={data.bio}
                                        onChange={(event) => setData('bio', event.target.value)}
                                        disabled={processing}
                                    />
                                </Field>
                                <label className="border-border flex items-center gap-3 rounded-lg border p-3 text-sm md:col-span-2">
                                    <Checkbox
                                        checked={data.accepts_online_sessions}
                                        onCheckedChange={(checked) => setData('accepts_online_sessions', checked === true)}
                                        disabled={processing}
                                    />
                                    <span>Accepts online sessions</span>
                                </label>
                            </div>
                        </section>

                        <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                            <h2 className="text-base font-semibold">How people reach you</h2>
                            <p className="text-muted-foreground mt-1 text-sm">
                                Choose whether visitors contact you directly or request sessions through the booking calendar.
                            </p>

                            <div className="mt-4 grid gap-3 md:grid-cols-2">
                                <ModeCard
                                    active={data.booking_mode === 'contact'}
                                    title="Direct contact"
                                    description="Show your phone, Messenger, and socials. No availability to maintain."
                                    onSelect={() => setData('booking_mode', 'contact')}
                                    disabled={processing}
                                />
                                <ModeCard
                                    active={data.booking_mode === 'booking'}
                                    title="Online booking"
                                    description="Visitors pick a slot from your weekly availability and you get verified reviews."
                                    onSelect={() => setData('booking_mode', 'booking')}
                                    disabled={processing}
                                />
                            </div>
                            <InputError message={errors.booking_mode} className="mt-3" />

                            <div className="mt-6 flex items-center justify-between gap-3">
                                <h3 className="text-sm font-semibold">Contact methods</h3>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setData('contacts', [...data.contacts, emptyContact()])}
                                    disabled={processing}
                                >
                                    <Plus />
                                    Add
                                </Button>
                            </div>
                            <InputError message={errors.contacts} className="mt-2" />
                            <div className="mt-3 flex flex-col gap-3">
                                {data.contacts.map((contact, index) => {
                                    const typeOption = CONTACT_TYPES.find((option) => option.value === contact.type);

                                    return (
                                        <div key={index} className={cn('border-border rounded-lg border p-3', !contact.is_visible && 'bg-muted/40')}>
                                            <div className="grid gap-3 md:grid-cols-[200px_minmax(0,1fr)_40px_40px] md:items-start">
                                                <Field label="Type">
                                                    <Select
                                                        value={contact.type}
                                                        onValueChange={(value) => updateContact(index, 'type', value)}
                                                        disabled={processing}
                                                    >
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {CONTACT_TYPES.map((option) => (
                                                                <SelectItem key={option.value} value={option.value}>
                                                                    {option.label}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </Field>
                                                <Field label={typeOption?.label ?? 'Value'} error={fieldError(errors, `contacts.${index}.value`)}>
                                                    <Input
                                                        value={contact.value}
                                                        onChange={(event) => updateContact(index, 'value', event.target.value)}
                                                        disabled={processing}
                                                        placeholder={typeOption?.placeholder}
                                                    />
                                                </Field>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="mt-6"
                                                    onClick={() => updateContact(index, 'is_visible', !contact.is_visible)}
                                                    disabled={processing}
                                                    title={
                                                        contact.is_visible
                                                            ? 'Visible to visitors — click to hide'
                                                            : 'Hidden from visitors — click to show'
                                                    }
                                                >
                                                    {contact.is_visible ? <Eye /> : <EyeOff />}
                                                    <span className="sr-only">{contact.is_visible ? 'Hide from visitors' : 'Show to visitors'}</span>
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="mt-6"
                                                    onClick={() => removeContact(index)}
                                                    disabled={processing}
                                                >
                                                    <Trash2 />
                                                </Button>
                                            </div>
                                            {!contact.is_visible && (
                                                <p className="text-muted-foreground mt-2 text-xs">Saved, but hidden from visitors.</p>
                                            )}
                                            {contact.type === 'other' && (
                                                <div className="mt-3">
                                                    <Field label="Custom label" error={fieldError(errors, `contacts.${index}.label`)}>
                                                        <Input
                                                            value={contact.label ?? ''}
                                                            onChange={(event) => updateContact(index, 'label', event.target.value)}
                                                            disabled={processing}
                                                            placeholder="e.g. TikTok"
                                                        />
                                                    </Field>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-base font-semibold">Sports</h2>
                                <Badge variant="outline">{data.sport_ids.length} selected</Badge>
                            </div>
                            <InputError message={errors.sport_ids} className="mt-3" />
                            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                {sports.map((sport) => (
                                    <label key={sport.id} className="border-border flex items-center gap-3 rounded-lg border p-3 text-sm">
                                        <Checkbox
                                            checked={data.sport_ids.includes(sport.id)}
                                            onCheckedChange={() => toggleSport(sport.id)}
                                            disabled={processing}
                                        />
                                        <span>{sport.name}</span>
                                    </label>
                                ))}
                            </div>
                        </section>

                        <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-base font-semibold">Services</h2>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setData('services', [...data.services, emptyService()])}
                                    disabled={processing}
                                >
                                    <Plus />
                                    Add
                                </Button>
                            </div>
                            <InputError message={errors.services} className="mt-3" />
                            <div className="mt-4 flex flex-col gap-3">
                                {data.services.map((service, index) => (
                                    <div key={index} className="border-border rounded-lg border p-3">
                                        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_120px_120px_40px] md:items-start">
                                            <Field label="Name" error={fieldError(errors, `services.${index}.name`)}>
                                                <Input
                                                    value={service.name}
                                                    onChange={(event) => updateService(index, 'name', event.target.value)}
                                                    disabled={processing}
                                                    placeholder="e.g. Private Coaching Session"
                                                />
                                            </Field>
                                            <Field label="Minutes" error={fieldError(errors, `services.${index}.duration_minutes`)}>
                                                <Input
                                                    type="number"
                                                    min="15"
                                                    max="480"
                                                    value={service.duration_minutes}
                                                    onChange={(event) => updateService(index, 'duration_minutes', event.target.value)}
                                                    disabled={processing}
                                                />
                                            </Field>
                                            <Field label="Price" error={fieldError(errors, `services.${index}.price`)}>
                                                <Input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={service.price}
                                                    onChange={(event) => updateService(index, 'price', event.target.value)}
                                                    disabled={processing}
                                                />
                                            </Field>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="mt-6"
                                                onClick={() => removeService(index)}
                                                disabled={processing}
                                            >
                                                <Trash2 />
                                            </Button>
                                        </div>
                                        <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,1fr)_180px] md:items-start">
                                            <Field label="Description" error={fieldError(errors, `services.${index}.description`)}>
                                                <Input
                                                    value={service.description ?? ''}
                                                    onChange={(event) => updateService(index, 'description', event.target.value)}
                                                    disabled={processing}
                                                    placeholder="e.g. One-on-one session focused on technique, conditioning, and game strategy."
                                                />
                                            </Field>
                                            <label className="border-border mt-6 flex h-10 items-center gap-3 rounded-md border px-3 text-sm">
                                                <Checkbox
                                                    checked={service.is_active}
                                                    onCheckedChange={(checked) => updateService(index, 'is_active', checked === true)}
                                                    disabled={processing}
                                                />
                                                <span>Active</span>
                                            </label>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    <aside className="flex flex-col gap-4">
                        <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                            <div className="text-muted-foreground flex items-center gap-2 text-sm">
                                <CalendarDays className="size-4" />
                                Trial access
                            </div>
                            <div className="mt-4 grid gap-3 text-sm">
                                <DateRow label="Started" value={profile.trial_started_at} />
                                <DateRow label="Ends" value={profile.trial_ends_at} />
                            </div>
                        </section>

                        {profile.profile_photo_url && (
                            <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border overflow-hidden rounded-lg border">
                                <img src={profile.profile_photo_url} alt={profile.display_name} className="aspect-video w-full object-cover" />
                            </section>
                        )}

                        <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                            <h2 className="text-base font-semibold">Publish Checklist</h2>
                            <div className="mt-4 flex flex-col gap-2">
                                {completionIssues.length > 0 ? (
                                    completionIssues.map((issue) => (
                                        <div key={issue} className="text-muted-foreground border-border rounded-md border px-3 py-2 text-sm">
                                            {issue}
                                        </div>
                                    ))
                                ) : (
                                    <Badge variant="secondary" className="w-fit">
                                        Ready to publish
                                    </Badge>
                                )}
                            </div>
                        </section>

                        <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                            <div className="grid gap-2">
                                <Button type="submit" disabled={processing}>
                                    <Save />
                                    Save draft
                                </Button>
                                <Button type="button" variant="secondary" disabled={processing} onClick={() => save(true)}>
                                    <Dumbbell />
                                    Publish profile
                                </Button>
                            </div>
                        </section>
                    </aside>
                </form>
            </div>
        </>
    );
}

CoachProfilePage.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default CoachProfilePage;

/**
 * "Preview" always opens coach.profile.preview rather than the real public
 * URL, since that route renders the same page regardless of publish status
 * — the public coaches.show route 404s on anything still in draft.
 */
function PublicPageActions({ profile }: { profile: CoachProfile }) {
    const publicUrl = profile.slug ? route('coaches.show', profile.slug) : null;
    const [qrOpen, setQrOpen] = useState(false);
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!qrOpen || !publicUrl) {
            return;
        }

        let cancelled = false;
        setQrDataUrl(null);

        toDataURL(publicUrl, { width: 320, margin: 2 })
            .then((dataUrl) => {
                if (!cancelled) {
                    setQrDataUrl(dataUrl);
                }
            })
            .catch(() => undefined);

        return () => {
            cancelled = true;
        };
    }, [qrOpen, publicUrl]);

    return (
        <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm" disabled={!profile.slug}>
                <a href={route('coach.profile.preview')} target="_blank" rel="noreferrer">
                    <ExternalLink />
                    Preview public page
                </a>
            </Button>
            <Dialog open={qrOpen} onOpenChange={setQrOpen}>
                <DialogTrigger asChild>
                    <Button type="button" variant="outline" size="sm" disabled={!publicUrl}>
                        <QrCode />
                        Generate QR
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Your public profile QR code</DialogTitle>
                        <DialogDescription>
                            Scan this to open your public coaching profile directly — handy for flyers, business cards, or gym signage.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col items-center gap-3">
                        {qrDataUrl ? (
                            <img src={qrDataUrl} alt="QR code linking to your public profile" className="border-border size-64 rounded-lg border" />
                        ) : (
                            <div className="border-border text-muted-foreground flex size-64 items-center justify-center rounded-lg border text-sm">
                                Generating…
                            </div>
                        )}
                        {publicUrl && <p className="text-muted-foreground text-center text-xs break-all">{publicUrl}</p>}
                    </div>
                    <DialogFooter>
                        {qrDataUrl && (
                            <Button asChild variant="secondary">
                                <a href={qrDataUrl} download={`${profile.slug ?? 'coach'}-qr-code.png`}>
                                    <Download />
                                    Download PNG
                                </a>
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function Field({ label, error, className, children }: { label: string; error?: string; className?: string; children: ReactNode }) {
    return (
        <div className={className ? `grid gap-2 ${className}` : 'grid gap-2'}>
            <Label>{label}</Label>
            {children}
            <InputError message={error} />
        </div>
    );
}

function ModeCard({
    active,
    title,
    description,
    onSelect,
    disabled,
}: {
    active: boolean;
    title: string;
    description: string;
    onSelect: () => void;
    disabled?: boolean;
}) {
    return (
        <button
            type="button"
            onClick={onSelect}
            disabled={disabled}
            className={`rounded-lg border p-4 text-left transition-colors disabled:opacity-50 ${
                active ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'
            }`}
        >
            <div className="flex items-center gap-2">
                <span className={`size-3 rounded-full border-2 ${active ? 'border-primary bg-primary' : 'border-muted-foreground'}`} />
                <span className="font-medium">{title}</span>
            </div>
            <p className="text-muted-foreground mt-2 text-sm">{description}</p>
        </button>
    );
}

/**
 * Cascading Province -> City/Municipality selects backed by the Philippine
 * Location API (proxied through LocationController so the API key stays
 * server-side). Falls back to a plain text input if the lookup endpoint
 * comes back empty — e.g. the configured API key isn't provisioned yet —
 * so the field never becomes unusable.
 */
function LocationFields({
    value,
    provinceCode,
    cityCode,
    onChange,
    disabled,
}: {
    value: string;
    provinceCode: string;
    cityCode: string;
    onChange: (selection: LocationSelection) => void;
    disabled?: boolean;
}) {
    // Profiles saved before the pickers existed only have a free-text
    // "City, Province" label; snapshot it so we can backfill the PSGC codes
    // once the option lists load.
    const [legacyValue] = useState(provinceCode ? '' : value);
    const { provinces, cities, status, citiesLoading } = usePhilippineLocations(provinceCode);

    useEffect(() => {
        if (!legacyValue || provinceCode || provinces.length === 0) {
            return;
        }

        const provincePart = legacyValue.split(',')[1]?.trim().toLowerCase();
        const matched = provincePart ? provinces.find((province) => province.name.toLowerCase() === provincePart) : undefined;

        if (matched) {
            onChange({
                location: legacyValue,
                location_province_code: matched.code,
                location_province: matched.name,
                location_city_code: '',
                location_city: '',
            });
        }
    }, [legacyValue, provinceCode, provinces, onChange]);

    useEffect(() => {
        if (!legacyValue || cityCode || cities.length === 0) {
            return;
        }

        const cityPart = legacyValue.split(',')[0]?.trim().toLowerCase();
        const matchedCity = cityPart ? cities.find((city) => city.name.toLowerCase() === cityPart) : undefined;
        const province = provinces.find((item) => item.code === provinceCode);

        if (matchedCity && province) {
            onChange(selectionFor(province, matchedCity));
        }
    }, [legacyValue, cityCode, cities, provinces, provinceCode, onChange]);

    if (status === 'unavailable') {
        return (
            <div className="grid gap-1">
                <Input
                    value={value}
                    onChange={(event) =>
                        onChange({
                            location: event.target.value,
                            location_province_code: '',
                            location_province: '',
                            location_city_code: '',
                            location_city: '',
                        })
                    }
                    disabled={disabled}
                    placeholder="e.g. Cebu City, Cebu"
                />
                <p className="text-muted-foreground text-xs">Location lookup is unavailable right now — enter your city and province manually.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-2">
            <Select
                value={provinceCode}
                onValueChange={(code) => {
                    const province = provinces.find((item) => item.code === code);

                    onChange({
                        location: '',
                        location_province_code: code,
                        location_province: province?.name ?? '',
                        location_city_code: '',
                        location_city: '',
                    });
                }}
                disabled={disabled || status === 'loading'}
            >
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Province" />
                </SelectTrigger>
                <SelectContent>
                    {provinces.map((province) => (
                        <SelectItem key={province.code} value={province.code}>
                            {province.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select
                value={cityCode}
                onValueChange={(code) => {
                    const province = provinces.find((item) => item.code === provinceCode);
                    const city = cities.find((item) => item.code === code);

                    if (province && city) {
                        onChange(selectionFor(province, city));
                    }
                }}
                disabled={disabled || !provinceCode || citiesLoading}
            >
                <SelectTrigger className="w-full">
                    <SelectValue placeholder={citiesLoading ? 'Loading…' : 'City / Municipality'} />
                </SelectTrigger>
                <SelectContent>
                    {cities.map((city) => (
                        <SelectItem key={city.code} value={city.code}>
                            {city.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}

function selectionFor(province: LocationOption, city: LocationOption): LocationSelection {
    return {
        location: `${city.name}, ${province.name}`,
        location_province_code: province.code,
        location_province: province.name,
        location_city_code: city.code,
        location_city: city.name,
    };
}

function DateRow({ label, value }: { label: string; value?: string | null }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">{label}</span>
            <span className="text-foreground font-medium">{formatDate(value)}</span>
        </div>
    );
}

function emptyService(): CoachService {
    return {
        name: '',
        description: '',
        duration_minutes: '',
        price: '',
        is_active: true,
    };
}

function emptyContact(): CoachContact {
    return {
        type: 'phone',
        label: '',
        value: '',
        is_visible: true,
    };
}

function fieldError(errors: Partial<Record<string, string>>, key: string) {
    return errors[key];
}

function formatDate(value?: string | null) {
    if (!value) {
        return 'Not set';
    }

    return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date(value));
}
