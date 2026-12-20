import { ContentForm, type ContentFormProps, type FormValues, useContentForm } from '@/components/admin/content-form';
import { contentTypes } from '@/components/admin/content-types';
import { Panel, TextAreaField, TextField, ToggleField } from '@/components/admin/fields';
import { MediaField } from '@/components/admin/media-picker';
import { adminFormLayout } from '@/layouts/admin-form-layout';

function PartnerForm(props: ContentFormProps<FormValues>) {
    const form = useContentForm(props);
    const { data, setData } = form;
    const errors = form.errors as Record<string, string>;

    return (
        <ContentForm
            props={props}
            form={form}
            seo={false}
            plural={contentTypes.partners.plural}
            title={props.item ? data.name || 'Edit partner' : 'New partner'}
        >
            <Panel description="Only list organisations you have a confirmed relationship with.">
                <TextField id="name" label="Name" required value={data.name} onChange={(value) => setData('name', value)} error={errors.name} />
                <TextField
                    id="partner_type"
                    label="Partnership type"
                    placeholder="e.g. Technology partner"
                    value={data.partner_type}
                    onChange={(value) => setData('partner_type', value)}
                    error={errors.partner_type}
                />
                <TextAreaField
                    id="description"
                    label="Description"
                    rows={4}
                    maxLength={2000}
                    value={data.description}
                    onChange={(value) => setData('description', value)}
                    error={errors.description}
                />
                <TextField
                    id="website_url"
                    type="url"
                    label="Website"
                    placeholder="https://"
                    value={data.website_url}
                    onChange={(value) => setData('website_url', value)}
                    error={errors.website_url}
                />
                <MediaField
                    label="Logo"
                    value={data.logo}
                    onChange={(value) => setData('logo', value)}
                    error={errors.logo_id}
                    hint="PNG or WebP with a transparent background works best."
                />
                <ToggleField
                    id="is_featured"
                    label="Show logo on the home page"
                    checked={!!data.is_featured}
                    onChange={(value) => setData('is_featured', value)}
                />
            </Panel>
        </ContentForm>
    );
}

PartnerForm.layout = adminFormLayout('partners');

export default PartnerForm;
