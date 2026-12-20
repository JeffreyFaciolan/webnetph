import { Panel, SelectField, TextAreaField, TextField } from '@/components/admin/fields';
import { MediaField } from '@/components/admin/media-picker';
import { AdminPageHeader, adminTitle } from '@/components/admin/page-header';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type MediaValue } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { type FormEvent } from 'react';

type LinkItem = { label: string; url: string };
type SocialItem = { platform: string; url: string };

type Settings = {
    company_name: string;
    tagline: string | null;
    primary_color: string;
    logo: MediaValue | null;
    logo_dark: MediaValue | null;
    favicon: MediaValue | null;
    default_og_image: MediaValue | null;
    default_meta_description: string | null;
    contact_email: string | null;
    contact_phone: string | null;
    address: string | null;
    map_url: string | null;
    business_hours: string | null;
    social_links: SocialItem[];
    navigation: LinkItem[];
    footer_text: string | null;
    footer_links: LinkItem[];
    inquiry_recipient_email: string | null;
};

type Props = { settings: Settings; socialPlatforms: string[] };

type SettingsForm = Omit<
    Settings,
    | 'tagline'
    | 'default_meta_description'
    | 'contact_email'
    | 'contact_phone'
    | 'address'
    | 'map_url'
    | 'business_hours'
    | 'footer_text'
    | 'inquiry_recipient_email'
> & {
    tagline: string;
    default_meta_description: string;
    contact_email: string;
    contact_phone: string;
    address: string;
    map_url: string;
    business_hours: string;
    footer_text: string;
    inquiry_recipient_email: string;
};

type MediaKey = 'logo' | 'logo_dark' | 'favicon' | 'default_og_image';

const platformLabels: Record<string, string> = { x: 'X (Twitter)', linkedin: 'LinkedIn', youtube: 'YouTube', tiktok: 'TikTok', github: 'GitHub' };

function SiteSettings({ settings, socialPlatforms }: Props) {
    const form = useForm<SettingsForm>({
        company_name: settings.company_name ?? '',
        tagline: settings.tagline ?? '',
        primary_color: settings.primary_color ?? '#1d4ed8',
        logo: settings.logo,
        logo_dark: settings.logo_dark,
        favicon: settings.favicon,
        default_og_image: settings.default_og_image,
        default_meta_description: settings.default_meta_description ?? '',
        contact_email: settings.contact_email ?? '',
        contact_phone: settings.contact_phone ?? '',
        address: settings.address ?? '',
        map_url: settings.map_url ?? '',
        business_hours: settings.business_hours ?? '',
        social_links: settings.social_links ?? [],
        navigation: settings.navigation ?? [],
        footer_text: settings.footer_text ?? '',
        footer_links: settings.footer_links ?? [],
        inquiry_recipient_email: settings.inquiry_recipient_email ?? '',
    });

    const errors = form.errors as Record<string, string | undefined>;

    function submit(event: FormEvent) {
        event.preventDefault();
        form.transform((data) => {
            const { logo, logo_dark, favicon, default_og_image, ...rest } = data;
            return {
                ...rest,
                logo_id: logo?.id ?? null,
                logo_dark_id: logo_dark?.id ?? null,
                favicon_id: favicon?.id ?? null,
                default_og_image_id: default_og_image?.id ?? null,
            };
        });
        form.put(route('admin.settings.update'), { preserveScroll: true });
    }

    const media = (key: MediaKey, label: string, hint?: string) => (
        <MediaField label={label} hint={hint} value={form.data[key]} onChange={(value) => form.setData(key, value)} error={errors[`${key}_id`]} />
    );

    return (
        <>
            <Head title={adminTitle('Site settings')} />
            <form onSubmit={submit} className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <AdminPageHeader
                    title="Site settings"
                    description="Company details, branding, contact information, navigation and footer shown across the public website."
                    actions={
                        <Button type="submit" disabled={form.processing}>
                            Save settings
                        </Button>
                    }
                />

                <div className="grid items-start gap-6 xl:grid-cols-2">
                    <Panel title="Company & branding">
                        <TextField
                            id="company_name"
                            label="Company name"
                            required
                            value={form.data.company_name}
                            onChange={(value) => form.setData('company_name', value)}
                            error={errors.company_name}
                        />
                        <TextField
                            id="tagline"
                            label="Tagline"
                            value={form.data.tagline}
                            onChange={(value) => form.setData('tagline', value)}
                            error={errors.tagline}
                            hint="Short phrase used in the home page title and footer."
                        />
                        <div className="grid gap-1.5">
                            <Label htmlFor="primary_color">Brand color</Label>
                            <div className="flex items-center gap-3">
                                <input
                                    id="primary_color"
                                    type="color"
                                    value={form.data.primary_color}
                                    onChange={(event) => form.setData('primary_color', event.target.value)}
                                    className="border-border h-9 w-14 cursor-pointer rounded-md border"
                                />
                                <code className="text-sm">{form.data.primary_color}</code>
                            </div>
                            <p className="text-muted-foreground text-xs">
                                Used for buttons and links. Pick a dark enough color for white text to stay readable.
                            </p>
                            <InputError message={errors.primary_color} />
                        </div>
                        {media(
                            'logo',
                            'Logo',
                            'Shown in the header and footer. SVG is not accepted; use a PNG or WebP with a transparent background.',
                        )}
                        {media('logo_dark', 'Logo for dark mode (optional)')}
                        {media('favicon', 'Favicon (optional)', 'Square image, at least 64×64 px.')}
                    </Panel>

                    <Panel title="Search & sharing">
                        <TextAreaField
                            id="default_meta_description"
                            label="Default meta description"
                            rows={3}
                            maxLength={320}
                            value={form.data.default_meta_description}
                            onChange={(value) => form.setData('default_meta_description', value)}
                            error={errors.default_meta_description}
                            hint="Used by search engines when a page has no description of its own. Aim for 150–160 characters."
                        />
                        {media(
                            'default_og_image',
                            'Default social sharing image',
                            'Shown when a link is shared on social media and the page has no image. 1200×630 px works best.',
                        )}
                    </Panel>

                    <Panel
                        title="Contact information"
                        description="Shown on the Contact page, in the footer and in structured data for search engines."
                    >
                        <TextField
                            id="contact_email"
                            label="Email"
                            type="email"
                            value={form.data.contact_email}
                            onChange={(value) => form.setData('contact_email', value)}
                            error={errors.contact_email}
                        />
                        <TextField
                            id="contact_phone"
                            label="Phone"
                            value={form.data.contact_phone}
                            onChange={(value) => form.setData('contact_phone', value)}
                            error={errors.contact_phone}
                        />
                        <TextAreaField
                            id="address"
                            label="Address"
                            rows={3}
                            value={form.data.address}
                            onChange={(value) => form.setData('address', value)}
                            error={errors.address}
                        />
                        <TextField
                            id="map_url"
                            label="Map link"
                            type="url"
                            placeholder="https://maps.google.com/…"
                            value={form.data.map_url}
                            onChange={(value) => form.setData('map_url', value)}
                            error={errors.map_url}
                        />
                        <TextField
                            id="business_hours"
                            label="Business hours"
                            value={form.data.business_hours}
                            onChange={(value) => form.setData('business_hours', value)}
                            error={errors.business_hours}
                        />
                        <TextField
                            id="inquiry_recipient_email"
                            label="Send inquiries to"
                            type="email"
                            value={form.data.inquiry_recipient_email}
                            onChange={(value) => form.setData('inquiry_recipient_email', value)}
                            error={errors.inquiry_recipient_email}
                            hint="Not shown publicly. Each contact-form inquiry is emailed here; all inquiries are also kept in the CMS."
                        />
                    </Panel>

                    <Panel title="Social links">
                        <ListEditor
                            legend="Social profiles"
                            items={form.data.social_links}
                            onChange={(items) => form.setData('social_links', items)}
                            blank={{ platform: socialPlatforms[0], url: '' }}
                            addLabel="Add social link"
                            max={12}
                            render={(item, index, update) => (
                                <>
                                    <SelectField
                                        id={`social-${index}-platform`}
                                        label="Platform"
                                        options={socialPlatforms.map((platform) => ({
                                            value: platform,
                                            label: platformLabels[platform] ?? platform.charAt(0).toUpperCase() + platform.slice(1),
                                        }))}
                                        value={item.platform}
                                        onChange={(value) => update({ platform: value })}
                                        error={errors[`social_links.${index}.platform`]}
                                    />
                                    <TextField
                                        id={`social-${index}-url`}
                                        label="Profile URL"
                                        type="url"
                                        value={item.url}
                                        onChange={(value) => update({ url: value })}
                                        error={errors[`social_links.${index}.url`]}
                                    />
                                </>
                            )}
                        />
                    </Panel>

                    <Panel
                        title="Main navigation"
                        description="Links in the header menu, in order. Use paths such as /portfolio for pages on this site."
                    >
                        <ListEditor
                            legend="Navigation links"
                            items={form.data.navigation}
                            onChange={(items) => form.setData('navigation', items)}
                            blank={{ label: '', url: '/' }}
                            addLabel="Add menu link"
                            max={12}
                            render={(item, index, update) => (
                                <LinkFields prefix={`navigation.${index}`} item={item} update={update} errors={errors} />
                            )}
                        />
                    </Panel>

                    <Panel title="Footer">
                        <TextAreaField
                            id="footer_text"
                            label="Footer text"
                            rows={3}
                            value={form.data.footer_text}
                            onChange={(value) => form.setData('footer_text', value)}
                            error={errors.footer_text}
                            hint="A short description of the company."
                        />
                        <ListEditor
                            legend="Footer links"
                            items={form.data.footer_links}
                            onChange={(items) => form.setData('footer_links', items)}
                            blank={{ label: '', url: '/' }}
                            addLabel="Add footer link"
                            max={20}
                            render={(item, index, update) => (
                                <LinkFields prefix={`footer_links.${index}`} item={item} update={update} errors={errors} />
                            )}
                        />
                    </Panel>
                </div>

                <div className="flex justify-end">
                    <Button type="submit" disabled={form.processing}>
                        Save settings
                    </Button>
                </div>
            </form>
        </>
    );
}

function LinkFields({
    prefix,
    item,
    update,
    errors,
}: {
    prefix: string;
    item: LinkItem;
    update: (patch: Partial<LinkItem>) => void;
    errors: Record<string, string | undefined>;
}) {
    const id = prefix.replace('.', '-');
    return (
        <div className="grid gap-3 sm:grid-cols-2">
            <TextField
                id={`${id}-label`}
                label="Label"
                value={item.label}
                onChange={(value) => update({ label: value })}
                error={errors[`${prefix}.label`]}
            />
            <TextField id={`${id}-url`} label="Link" value={item.url} onChange={(value) => update({ url: value })} error={errors[`${prefix}.url`]} />
        </div>
    );
}

function ListEditor<T extends Record<string, string>>({
    legend,
    items,
    onChange,
    blank,
    addLabel,
    max,
    render,
}: {
    legend: string;
    items: T[];
    onChange: (items: T[]) => void;
    blank: T;
    addLabel: string;
    max: number;
    render: (item: T, index: number, update: (patch: Partial<T>) => void) => React.ReactNode;
}) {
    function move(index: number, offset: number) {
        const next = [...items];
        const [item] = next.splice(index, 1);
        next.splice(index + offset, 0, item);
        onChange(next);
    }

    return (
        <fieldset className="grid gap-3">
            <legend className="sr-only">{legend}</legend>
            {items.length === 0 && <p className="text-muted-foreground text-sm">None yet.</p>}
            {items.map((item, index) => (
                <div key={index} className="border-border grid gap-3 rounded-xl border p-3">
                    {render(item, index, (patch) => onChange(items.map((current, i) => (i === index ? { ...current, ...patch } : current))))}
                    <div className="flex justify-end gap-1">
                        <Button type="button" size="sm" variant="ghost" disabled={index === 0} onClick={() => move(index, -1)}>
                            <ArrowUp />
                            <span className="sr-only">Move up</span>
                        </Button>
                        <Button type="button" size="sm" variant="ghost" disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                            <ArrowDown />
                            <span className="sr-only">Move down</span>
                        </Button>
                        <Button type="button" size="sm" variant="ghost" onClick={() => onChange(items.filter((_, i) => i !== index))}>
                            <Trash2 />
                            Remove
                        </Button>
                    </div>
                </div>
            ))}
            {items.length < max && (
                <Button type="button" variant="outline" size="sm" className="justify-self-start" onClick={() => onChange([...items, { ...blank }])}>
                    <Plus />
                    {addLabel}
                </Button>
            )}
        </fieldset>
    );
}

SiteSettings.layout = (page: React.ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Dashboard', href: route('admin.dashboard') },
            { title: 'Site settings', href: route('admin.settings.edit') },
        ]}
    >
        {page}
    </AppLayout>
);

export default SiteSettings;
