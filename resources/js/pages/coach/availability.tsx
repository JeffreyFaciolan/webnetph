import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { CalendarClock, Plus, Save, Trash2 } from 'lucide-react';
import { FormEventHandler } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: route('dashboard'),
    },
    {
        title: 'Availability',
        href: route('coach.availability.edit'),
    },
];

type Availability = {
    id?: number;
    weekday: number;
    starts_at: string;
    ends_at: string;
    slot_interval_minutes: number | string;
    is_active: boolean;
};

type BlockedDate = {
    id?: number;
    blocked_date: string;
    reason?: string | null;
};

type AvailabilityForm = {
    availability: Availability[];
    blocked_dates: BlockedDate[];
};

const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function CoachAvailabilityPage({ availability, blockedDates }: { availability: Availability[]; blockedDates: BlockedDate[] }) {
    const { data, setData, put, processing, errors } = useForm<AvailabilityForm>({
        availability: weekdays.map((_, weekday) => {
            const existing = availability.find((slot) => slot.weekday === weekday);

            return {
                weekday,
                starts_at: trimTime(existing?.starts_at ?? '09:00'),
                ends_at: trimTime(existing?.ends_at ?? '17:00'),
                slot_interval_minutes: existing?.slot_interval_minutes ?? 60,
                is_active: existing?.is_active ?? (weekday >= 1 && weekday <= 5),
            };
        }),
        blocked_dates:
            blockedDates.length > 0
                ? blockedDates.map((blockedDate) => ({ ...blockedDate, blocked_date: blockedDate.blocked_date.slice(0, 10) }))
                : [],
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        put(route('coach.availability.update'), { preserveScroll: true });
    };

    const updateAvailability = (index: number, field: keyof Availability, value: string | number | boolean) => {
        setData(
            'availability',
            data.availability.map((slot, slotIndex) => (slotIndex === index ? { ...slot, [field]: value } : slot)),
        );
    };

    const updateBlockedDate = (index: number, field: keyof BlockedDate, value: string) => {
        setData(
            'blocked_dates',
            data.blocked_dates.map((blockedDate, blockedDateIndex) =>
                blockedDateIndex === index ? { ...blockedDate, [field]: value } : blockedDate,
            ),
        );
    };

    return (
        <>
            <Head title="Coach Availability" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <CalendarClock className="size-4" />
                        Coach schedule
                    </div>
                    <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">Availability</h1>
                    <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
                        Set the weekly windows guests can request and block dates you do not want booked.
                    </p>
                </div>

                <form className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]" onSubmit={submit}>
                    <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-base font-semibold">Weekly Availability</h2>
                            <Badge variant="outline">{data.availability.filter((slot) => slot.is_active).length} active days</Badge>
                        </div>
                        <div className="mt-4 grid gap-3">
                            {data.availability.map((slot, index) => (
                                <div
                                    key={slot.weekday}
                                    className="border-border grid gap-3 rounded-lg border p-3 md:grid-cols-[140px_1fr_1fr_120px] md:items-start"
                                >
                                    <label className="mt-7 flex items-center gap-3 text-sm">
                                        <Checkbox
                                            checked={slot.is_active}
                                            onCheckedChange={(checked) => updateAvailability(index, 'is_active', checked === true)}
                                            disabled={processing}
                                        />
                                        <span>{weekdays[slot.weekday]}</span>
                                    </label>
                                    <Field label="Starts" error={fieldError(errors, `availability.${index}.starts_at`)}>
                                        <Input
                                            type="time"
                                            value={slot.starts_at}
                                            onChange={(event) => updateAvailability(index, 'starts_at', event.target.value)}
                                            disabled={processing || !slot.is_active}
                                        />
                                    </Field>
                                    <Field label="Ends" error={fieldError(errors, `availability.${index}.ends_at`)}>
                                        <Input
                                            type="time"
                                            value={slot.ends_at}
                                            onChange={(event) => updateAvailability(index, 'ends_at', event.target.value)}
                                            disabled={processing || !slot.is_active}
                                        />
                                    </Field>
                                    <Field label="Interval" error={fieldError(errors, `availability.${index}.slot_interval_minutes`)}>
                                        <Input
                                            type="number"
                                            min="15"
                                            max="240"
                                            step="15"
                                            value={slot.slot_interval_minutes}
                                            onChange={(event) => updateAvailability(index, 'slot_interval_minutes', event.target.value)}
                                            disabled={processing || !slot.is_active}
                                        />
                                    </Field>
                                </div>
                            ))}
                        </div>
                    </section>

                    <aside className="flex flex-col gap-4">
                        <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-base font-semibold">Blocked Dates</h2>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setData('blocked_dates', [...data.blocked_dates, { blocked_date: '', reason: '' }])}
                                    disabled={processing}
                                >
                                    <Plus />
                                    Add
                                </Button>
                            </div>
                            <InputError message={errors.blocked_dates} className="mt-3" />
                            <div className="mt-4 grid gap-3">
                                {data.blocked_dates.length === 0 && <p className="text-muted-foreground text-sm">No blocked dates.</p>}
                                {data.blocked_dates.map((blockedDate, index) => (
                                    <div key={index} className="border-border rounded-lg border p-3">
                                        <div className="grid gap-3">
                                            <Field label="Date" error={fieldError(errors, `blocked_dates.${index}.blocked_date`)}>
                                                <Input
                                                    type="date"
                                                    value={blockedDate.blocked_date}
                                                    onChange={(event) => updateBlockedDate(index, 'blocked_date', event.target.value)}
                                                    disabled={processing}
                                                />
                                            </Field>
                                            <Field label="Reason" error={fieldError(errors, `blocked_dates.${index}.reason`)}>
                                                <Input
                                                    value={blockedDate.reason ?? ''}
                                                    onChange={(event) => updateBlockedDate(index, 'reason', event.target.value)}
                                                    disabled={processing}
                                                />
                                            </Field>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    setData(
                                                        'blocked_dates',
                                                        data.blocked_dates.filter((_, blockedIndex) => blockedIndex !== index),
                                                    )
                                                }
                                                disabled={processing}
                                            >
                                                <Trash2 />
                                                Remove
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                            <Button type="submit" disabled={processing} className="w-full">
                                <Save />
                                Save availability
                            </Button>
                        </section>
                    </aside>
                </form>
            </div>
        </>
    );
}

CoachAvailabilityPage.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default CoachAvailabilityPage;

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <div className="grid gap-2">
            <Label>{label}</Label>
            {children}
            <InputError message={error} />
        </div>
    );
}

function fieldError(errors: Partial<Record<string, string>>, key: string) {
    return errors[key];
}

function trimTime(value: string) {
    return value.slice(0, 5);
}
