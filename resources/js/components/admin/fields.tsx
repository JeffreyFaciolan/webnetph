import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { type Option } from '@/types';
import { type ComponentProps, type ReactNode } from 'react';

/**
 * Label + control + hint + error, with the ids wired for screen readers.
 */
export function Field({
    id,
    label,
    hint,
    error,
    required,
    children,
    className,
}: {
    id: string;
    label: string;
    hint?: ReactNode;
    error?: string;
    required?: boolean;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('grid gap-1.5', className)}>
            <Label htmlFor={id}>
                {label}
                {required && (
                    <span className="text-destructive" aria-hidden="true">
                        {' '}
                        *
                    </span>
                )}
            </Label>
            {children}
            {hint && (
                <p id={`${id}-hint`} className="text-muted-foreground text-xs leading-5">
                    {hint}
                </p>
            )}
            <InputError id={`${id}-error`} message={error} />
        </div>
    );
}

function describedBy(id: string, hint?: ReactNode, error?: string) {
    return [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined;
}

type TextFieldProps = Omit<ComponentProps<'input'>, 'onChange' | 'value'> & {
    id: string;
    label: string;
    value: string | null | undefined;
    onChange: (value: string) => void;
    hint?: ReactNode;
    error?: string;
};

export function TextField({ id, label, value, onChange, hint, error, required, className, ...props }: TextFieldProps) {
    return (
        <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
            <Input
                id={id}
                value={value ?? ''}
                onChange={(event) => onChange(event.target.value)}
                required={required}
                aria-invalid={!!error}
                aria-describedby={describedBy(id, hint, error)}
                className="h-10"
                {...props}
            />
        </Field>
    );
}

type TextAreaFieldProps = Omit<ComponentProps<'textarea'>, 'onChange' | 'value'> & {
    id: string;
    label: string;
    value: string | null | undefined;
    onChange: (value: string) => void;
    hint?: ReactNode;
    error?: string;
    markdown?: boolean;
};

export const textareaClass =
    'bg-input/50 focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:border-destructive w-full rounded-2xl border border-transparent px-3 py-2 text-sm leading-6 transition-[color,box-shadow] outline-none focus-visible:ring-3';

export function TextAreaField({ id, label, value, onChange, hint, error, required, markdown, rows = 4, className, ...props }: TextAreaFieldProps) {
    const fullHint = markdown ? (
        <>
            {hint} {hint ? ' ' : ''}Supports Markdown: <code>## Heading</code>, <code>**bold**</code>, <code>- list</code>,{' '}
            <code>[link](https://…)</code>. HTML is not allowed.
        </>
    ) : (
        hint
    );

    return (
        <Field id={id} label={label} hint={fullHint} error={error} required={required} className={className}>
            <textarea
                id={id}
                rows={rows}
                value={value ?? ''}
                onChange={(event) => onChange(event.target.value)}
                required={required}
                aria-invalid={!!error}
                aria-describedby={describedBy(id, fullHint, error)}
                className={cn(textareaClass, markdown && 'font-mono text-[13px]')}
                {...props}
            />
        </Field>
    );
}

export const selectClass =
    'bg-input/50 focus-visible:border-ring focus-visible:ring-ring/30 h-10 w-full rounded-2xl border border-transparent px-3 text-sm outline-none focus-visible:ring-3';

export function SelectField({
    id,
    label,
    value,
    onChange,
    options,
    hint,
    error,
    required,
    placeholder,
}: {
    id: string;
    label: string;
    value: string | number | null | undefined;
    onChange: (value: string) => void;
    options: Option[];
    hint?: ReactNode;
    error?: string;
    required?: boolean;
    placeholder?: string;
}) {
    return (
        <Field id={id} label={label} hint={hint} error={error} required={required}>
            <select
                id={id}
                value={value ?? ''}
                onChange={(event) => onChange(event.target.value)}
                required={required}
                aria-invalid={!!error}
                aria-describedby={describedBy(id, hint, error)}
                className={selectClass}
            >
                {placeholder !== undefined && <option value="">{placeholder}</option>}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </Field>
    );
}

export function ToggleField({
    id,
    label,
    description,
    checked,
    onChange,
}: {
    id: string;
    label: string;
    description?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <label htmlFor={id} className="border-border hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-xl border p-3">
            <input
                id={id}
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className="accent-primary mt-0.5 size-4"
            />
            <span className="grid gap-0.5">
                <span className="text-sm font-medium">{label}</span>
                {description && <span className="text-muted-foreground text-xs">{description}</span>}
            </span>
        </label>
    );
}

/**
 * Card used to group form fields.
 */
export function Panel({
    title,
    description,
    children,
    className,
}: {
    title?: string;
    description?: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section className={cn('bg-card border-border rounded-xl border p-5', className)}>
            {title && <h2 className="text-base font-semibold">{title}</h2>}
            {description && <p className="text-muted-foreground mt-1 text-sm">{description}</p>}
            <div className={cn('grid gap-5', (title || description) && 'mt-5')}>{children}</div>
        </section>
    );
}
