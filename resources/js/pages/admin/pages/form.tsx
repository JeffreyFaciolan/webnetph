import { ContentForm, type ContentFormProps, type FormValues, useContentForm } from '@/components/admin/content-form';
import { contentTypes } from '@/components/admin/content-types';
import { Panel, TextAreaField, TextField, ToggleField } from '@/components/admin/fields';
import { MediaField } from '@/components/admin/media-picker';
import { Button } from '@/components/ui/button';
import { adminFormLayout } from '@/layouts/admin-form-layout';
import { type MediaValue } from '@/types';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

type FieldDef = {
    type: 'text' | 'textarea' | 'markdown' | 'image' | 'url' | 'toggle' | 'repeater';
    label: string;
    max?: number;
    help?: string;
    max_items?: number;
    item_label?: string;
    fields?: Record<string, FieldDef>;
};

type SectionDef = { label: string; description?: string; fields: Record<string, FieldDef> };

type Props = ContentFormProps<FormValues> & { schema: Record<string, SectionDef> | [] };

function PageForm(props: Props) {
    const form = useContentForm(props);
    const { data, setData } = form;
    const errors = form.errors as Record<string, string>;
    const schema = Array.isArray(props.schema) ? {} : props.schema;
    const usesSections = Object.keys(schema).length > 0;
    const [media, setMedia] = useState<Record<string, MediaValue>>(props.item?.section_media ?? {});

    const sections: Record<string, Record<string, unknown>> = data.sections ?? {};

    function setField(section: string, field: string, value: unknown) {
        setData('sections', { ...sections, [section]: { ...(sections[section] ?? {}), [field]: value } });
    }

    return (
        <ContentForm props={props} form={form} plural={contentTypes.pages.plural} title={props.item ? data.title || 'Edit page' : 'New legal page'}>
            <Panel>
                <TextField
                    id="title"
                    label="Page title"
                    required
                    value={data.title}
                    onChange={(value) => setData('title', value)}
                    error={errors.title}
                />
                {data.is_system ? (
                    <p className="text-muted-foreground text-sm">This is a fixed page; its address cannot be changed.</p>
                ) : (
                    <TextField
                        id="slug"
                        label="URL slug"
                        value={data.slug}
                        onChange={(value) => setData('slug', value)}
                        error={errors.slug}
                        hint="The page is served at /your-slug. Leave empty to generate it from the title."
                    />
                )}
                <TextAreaField
                    id="summary"
                    label="Summary"
                    rows={2}
                    maxLength={500}
                    value={data.summary}
                    onChange={(value) => setData('summary', value)}
                    error={errors.summary}
                    hint="Used as the default search description."
                />
            </Panel>

            {!usesSections && (
                <Panel title="Content">
                    <TextAreaField
                        id="body"
                        label="Page text"
                        rows={22}
                        markdown
                        value={data.body}
                        onChange={(value) => setData('body', value)}
                        error={errors.body}
                    />
                </Panel>
            )}

            {Object.entries(schema).map(([sectionKey, section]) => (
                <Panel key={sectionKey} title={section.label} description={section.description}>
                    {Object.entries(section.fields).map(([fieldKey, field]) => {
                        const id = `sections-${sectionKey}-${fieldKey}`;
                        const value = sections[sectionKey]?.[fieldKey];
                        const error = errors[`sections.${sectionKey}.${fieldKey}`];

                        if (field.type === 'repeater') {
                            return (
                                <Repeater
                                    key={fieldKey}
                                    id={id}
                                    field={field}
                                    items={(value as Record<string, string>[] | undefined) ?? []}
                                    onChange={(items) => setField(sectionKey, fieldKey, items)}
                                    errorFor={(index, subKey) => errors[`sections.${sectionKey}.${fieldKey}.${index}.${subKey}`]}
                                />
                            );
                        }

                        if (field.type === 'image') {
                            const mediaId = value as number | null | undefined;

                            return (
                                <MediaField
                                    key={fieldKey}
                                    label={field.label}
                                    value={mediaId ? (media[mediaId] ?? { id: mediaId, url: '' }) : null}
                                    error={error}
                                    onChange={(picked) => {
                                        if (picked) {
                                            setMedia((current) => ({ ...current, [picked.id]: picked }));
                                        }
                                        setField(sectionKey, fieldKey, picked?.id ?? null);
                                    }}
                                />
                            );
                        }

                        return (
                            <SectionField
                                key={fieldKey}
                                id={id}
                                field={field}
                                value={value}
                                error={error}
                                onChange={(next) => setField(sectionKey, fieldKey, next)}
                            />
                        );
                    })}
                </Panel>
            ))}
        </ContentForm>
    );
}

function SectionField({
    id,
    field,
    value,
    error,
    onChange,
}: {
    id: string;
    field: FieldDef;
    value: unknown;
    error?: string;
    onChange: (value: unknown) => void;
}) {
    switch (field.type) {
        case 'toggle':
            return <ToggleField id={id} label={field.label} checked={Boolean(value)} onChange={onChange} />;
        case 'textarea':
        case 'markdown':
            return (
                <TextAreaField
                    id={id}
                    label={field.label}
                    rows={field.type === 'markdown' ? 8 : 3}
                    markdown={field.type === 'markdown'}
                    maxLength={field.max}
                    value={(value as string) ?? ''}
                    onChange={onChange}
                    error={error}
                    hint={field.help}
                />
            );
        default:
            return (
                <TextField
                    id={id}
                    label={field.label}
                    maxLength={field.max}
                    value={(value as string) ?? ''}
                    onChange={onChange}
                    error={error}
                    hint={field.help}
                    placeholder={field.type === 'url' ? '/contact or https://…' : undefined}
                />
            );
    }
}

function Repeater({
    id,
    field,
    items,
    onChange,
    errorFor,
}: {
    id: string;
    field: FieldDef;
    items: Record<string, string>[];
    onChange: (items: Record<string, string>[]) => void;
    errorFor: (index: number, key: string) => string | undefined;
}) {
    const subFields = Object.entries(field.fields ?? {});
    const canAdd = items.length < (field.max_items ?? 20);

    function update(index: number, key: string, value: string) {
        onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
    }

    function move(index: number, offset: number) {
        const next = [...items];
        const [item] = next.splice(index, 1);
        next.splice(index + offset, 0, item);
        onChange(next);
    }

    return (
        <fieldset className="grid gap-3">
            <legend className="mb-2 text-sm font-medium">{field.label}</legend>
            {items.map((item, index) => (
                <div key={index} className="border-border grid gap-3 rounded-xl border p-3">
                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground text-xs font-medium">
                            {field.item_label ?? 'Item'} {index + 1}
                        </span>
                        <div className="flex gap-1">
                            <Button type="button" size="icon-sm" variant="ghost" disabled={index === 0} onClick={() => move(index, -1)}>
                                <ArrowUp />
                                <span className="sr-only">Move up</span>
                            </Button>
                            <Button type="button" size="icon-sm" variant="ghost" disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                                <ArrowDown />
                                <span className="sr-only">Move down</span>
                            </Button>
                            <Button type="button" size="icon-sm" variant="ghost" onClick={() => onChange(items.filter((_, i) => i !== index))}>
                                <Trash2 />
                                <span className="sr-only">
                                    Remove {field.item_label ?? 'item'} {index + 1}
                                </span>
                            </Button>
                        </div>
                    </div>
                    {subFields.map(([key, sub]) =>
                        sub.type === 'textarea' ? (
                            <TextAreaField
                                key={key}
                                id={`${id}-${index}-${key}`}
                                label={sub.label}
                                rows={2}
                                maxLength={sub.max}
                                value={item[key] ?? ''}
                                onChange={(value) => update(index, key, value)}
                                error={errorFor(index, key)}
                            />
                        ) : (
                            <TextField
                                key={key}
                                id={`${id}-${index}-${key}`}
                                label={sub.label}
                                maxLength={sub.max}
                                value={item[key] ?? ''}
                                onChange={(value) => update(index, key, value)}
                                error={errorFor(index, key)}
                            />
                        ),
                    )}
                </div>
            ))}
            {canAdd && (
                <div>
                    <Button type="button" size="sm" variant="outline" onClick={() => onChange([...items, {}])}>
                        <Plus />
                        Add {(field.item_label ?? 'item').toLowerCase()}
                    </Button>
                </div>
            )}
        </fieldset>
    );
}

PageForm.layout = adminFormLayout('pages');

export default PageForm;
