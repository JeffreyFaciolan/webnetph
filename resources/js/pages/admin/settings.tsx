import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { formatMoney } from '@/lib/platform-format';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { CalendarClock, Coins, Globe, Mail, Send, Settings, Star } from 'lucide-react';
import { FormEvent, ReactNode, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Settings', href: route('admin.settings.edit') },
];

type PlatformSettingsForm = {
    currency: string;
    locale: string;
    timezone: string;
    date_format: string;
    booking_min_notice_hours: number | string;
    booking_max_advance_days: number | string;
    booking_cancel_cutoff_hours: number | string;
    coach_trial_days: number | string;
    coach_grace_days: number | string;
    review_auto_approve: boolean;
    review_flag_rating: number | string;
};

type SettingsProps = {
    notificationSettings: {
        admin_alert_email: string;
    };
    platformSettings: PlatformSettingsForm;
    timezoneOptions: string[];
    dateFormatOptions: string[];
};

const TABS = [
    { id: 'notifications', label: 'Notifications', icon: Mail },
    { id: 'currency', label: 'Currency', icon: Coins },
    { id: 'localization', label: 'Localization', icon: Globe },
    { id: 'bookings', label: 'Bookings & Trials', icon: CalendarClock },
    { id: 'reviews', label: 'Reviews', icon: Star },
] as const;

type TabId = (typeof TABS)[number]['id'];

function AdminSettings({ notificationSettings, platformSettings, timezoneOptions, dateFormatOptions }: SettingsProps) {
    const { flash } = usePage<SharedData>().props;
    const [tab, setTab] = useState<TabId>('notifications');

    const notifications = useForm({
        admin_alert_email: notificationSettings.admin_alert_email ?? '',
    });

    const platform = useForm<PlatformSettingsForm>({ ...platformSettings });

    function saveNotifications(event: FormEvent) {
        event.preventDefault();
        notifications.put(route('admin.settings.update'), { preserveScroll: true });
    }

    function savePlatform(event: FormEvent) {
        event.preventDefault();
        platform.put(route('admin.settings.platform.update'), { preserveScroll: true });
    }

    const previewPlatform = {
        currency: platform.data.currency || 'PHP',
        locale: platform.data.locale || 'en-PH',
        timezone: platform.data.timezone || 'Asia/Manila',
        date_format: platform.data.date_format || 'medium',
    };

    return (
        <>
            <Head title="Settings" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <Settings className="size-4" />
                        Admin controls
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3">
                        <h1 className="text-foreground text-2xl font-semibold tracking-normal">Settings</h1>
                        <Badge variant="secondary">Admin</Badge>
                    </div>
                    {flash?.success && (
                        <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                            {flash.success}
                        </p>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    {TABS.map(({ id, label, icon: Icon }) => (
                        <Button key={id} type="button" size="sm" variant={tab === id ? 'default' : 'outline'} onClick={() => setTab(id)}>
                            <Icon className="size-4" />
                            {label}
                        </Button>
                    ))}
                </div>

                {tab === 'notifications' ? (
                    <form
                        onSubmit={saveNotifications}
                        className="border-sidebar-border/70 bg-background dark:border-sidebar-border max-w-3xl rounded-lg border p-4"
                    >
                        <SectionHeading
                            icon={<Mail className="size-4" />}
                            title="Notifications"
                            description="Where operational alerts (payment reviews, etc.) are delivered."
                        />

                        <div className="mt-4 grid gap-2">
                            <Label htmlFor="admin_alert_email">Admin alert email</Label>
                            <Input
                                id="admin_alert_email"
                                type="email"
                                value={notifications.data.admin_alert_email}
                                onChange={(event) => notifications.setData('admin_alert_email', event.target.value)}
                                placeholder="admin@example.com"
                            />
                            <InputError message={notifications.errors.admin_alert_email} />
                            <InputError message={notifications.errors.test_email} />
                        </div>

                        <div className="mt-5 flex flex-wrap gap-2">
                            <Button type="submit" disabled={notifications.processing}>
                                Save settings
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={notifications.processing}
                                onClick={() => notifications.post(route('admin.settings.test-email'), { preserveScroll: true })}
                            >
                                <Send className="size-4" />
                                Send test email
                            </Button>
                        </div>
                    </form>
                ) : (
                    <form
                        onSubmit={savePlatform}
                        className="border-sidebar-border/70 bg-background dark:border-sidebar-border max-w-3xl rounded-lg border p-4"
                    >
                        {tab === 'currency' && (
                            <>
                                <SectionHeading
                                    icon={<Coins className="size-4" />}
                                    title="Currency"
                                    description="Applied to every price shown to coaches, admins, and the public site."
                                />
                                <div className="mt-4 grid gap-4 md:grid-cols-2">
                                    <Field label="Currency code" error={platform.errors.currency} hint="ISO 4217, e.g. PHP, USD, AUD.">
                                        <Input
                                            value={platform.data.currency}
                                            onChange={(event) => platform.setData('currency', event.target.value.toUpperCase())}
                                            maxLength={3}
                                            placeholder="PHP"
                                        />
                                    </Field>
                                    <Field label="Preview" hint="How prices will render across the app.">
                                        <div className="border-input bg-muted/40 flex h-10 items-center rounded-md border px-3 text-sm font-medium">
                                            {formatMoney(1234.5, previewPlatform)}
                                        </div>
                                    </Field>
                                </div>
                            </>
                        )}

                        {tab === 'localization' && (
                            <>
                                <SectionHeading
                                    icon={<Globe className="size-4" />}
                                    title="Localization"
                                    description="Controls how dates and numbers are displayed."
                                />
                                <div className="mt-4 grid gap-4 md:grid-cols-2">
                                    <Field label="Locale" error={platform.errors.locale} hint="BCP 47 tag, e.g. en-PH.">
                                        <Input
                                            value={platform.data.locale}
                                            onChange={(event) => platform.setData('locale', event.target.value)}
                                            placeholder="en-PH"
                                        />
                                    </Field>
                                    <Field label="Timezone" error={platform.errors.timezone}>
                                        <select
                                            value={platform.data.timezone}
                                            onChange={(event) => platform.setData('timezone', event.target.value)}
                                            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                        >
                                            {timezoneOptions.map((zone) => (
                                                <option key={zone} value={zone}>
                                                    {zone}
                                                </option>
                                            ))}
                                        </select>
                                    </Field>
                                    <Field label="Date format" error={platform.errors.date_format}>
                                        <select
                                            value={platform.data.date_format}
                                            onChange={(event) => platform.setData('date_format', event.target.value)}
                                            className="border-input bg-background h-10 rounded-md border px-3 text-sm capitalize"
                                        >
                                            {dateFormatOptions.map((option) => (
                                                <option key={option} value={option} className="capitalize">
                                                    {option}
                                                </option>
                                            ))}
                                        </select>
                                    </Field>
                                </div>
                            </>
                        )}

                        {tab === 'bookings' && (
                            <>
                                <SectionHeading
                                    icon={<CalendarClock className="size-4" />}
                                    title="Bookings & trials"
                                    description="Rules enforced when guests request or cancel sessions, and how long coach access lasts."
                                />
                                <div className="mt-4 grid gap-4 md:grid-cols-2">
                                    <Field
                                        label="Minimum notice (hours)"
                                        error={platform.errors.booking_min_notice_hours}
                                        hint="0 allows same-minute bookings."
                                    >
                                        <Input
                                            type="number"
                                            min="0"
                                            max="720"
                                            value={platform.data.booking_min_notice_hours}
                                            onChange={(event) => platform.setData('booking_min_notice_hours', event.target.value)}
                                        />
                                    </Field>
                                    <Field label="Maximum advance (days)" error={platform.errors.booking_max_advance_days}>
                                        <Input
                                            type="number"
                                            min="1"
                                            max="730"
                                            value={platform.data.booking_max_advance_days}
                                            onChange={(event) => platform.setData('booking_max_advance_days', event.target.value)}
                                        />
                                    </Field>
                                    <Field
                                        label="Guest cancellation cutoff (hours)"
                                        error={platform.errors.booking_cancel_cutoff_hours}
                                        hint="Guests cannot self-cancel inside this window."
                                    >
                                        <Input
                                            type="number"
                                            min="0"
                                            max="720"
                                            value={platform.data.booking_cancel_cutoff_hours}
                                            onChange={(event) => platform.setData('booking_cancel_cutoff_hours', event.target.value)}
                                        />
                                    </Field>
                                    <Field
                                        label="Coach trial length (days)"
                                        error={platform.errors.coach_trial_days}
                                        hint="Applied to newly registered coaches."
                                    >
                                        <Input
                                            type="number"
                                            min="0"
                                            max="365"
                                            value={platform.data.coach_trial_days}
                                            onChange={(event) => platform.setData('coach_trial_days', event.target.value)}
                                        />
                                    </Field>
                                    <Field
                                        label="Grace period after expiry (days)"
                                        error={platform.errors.coach_grace_days}
                                        hint="Profiles stay visible this long after a trial or subscription ends."
                                    >
                                        <Input
                                            type="number"
                                            min="0"
                                            max="90"
                                            value={platform.data.coach_grace_days}
                                            onChange={(event) => platform.setData('coach_grace_days', event.target.value)}
                                        />
                                    </Field>
                                </div>
                            </>
                        )}

                        {tab === 'reviews' && (
                            <>
                                <SectionHeading
                                    icon={<Star className="size-4" />}
                                    title="Review moderation"
                                    description="Decide whether guest reviews go live immediately."
                                />
                                <div className="mt-4 grid gap-4">
                                    <label className="border-border flex items-center gap-3 rounded-lg border p-3 text-sm">
                                        <Checkbox
                                            checked={platform.data.review_auto_approve}
                                            onCheckedChange={(checked) => platform.setData('review_auto_approve', checked === true)}
                                        />
                                        <span>Publish submitted reviews automatically</span>
                                    </label>
                                    <Field
                                        label="Always hold ratings at or below"
                                        error={platform.errors.review_flag_rating}
                                        hint="Low ratings still wait for moderation even when auto-approval is on. Set 0 to disable."
                                    >
                                        <Input
                                            type="number"
                                            min="0"
                                            max="5"
                                            value={platform.data.review_flag_rating}
                                            onChange={(event) => platform.setData('review_flag_rating', event.target.value)}
                                            className="md:max-w-40"
                                        />
                                    </Field>
                                </div>
                            </>
                        )}

                        <div className="mt-5">
                            <Button type="submit" disabled={platform.processing}>
                                Save settings
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </>
    );
}

AdminSettings.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default AdminSettings;

function SectionHeading({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
    return (
        <div>
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
                {icon}
                {title}
            </div>
            <p className="text-muted-foreground mt-2 text-xs">{description}</p>
        </div>
    );
}

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
    return (
        <div className="grid gap-2">
            <Label>{label}</Label>
            {children}
            {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
            <InputError message={error} />
        </div>
    );
}
