import { ContentForm, type ContentFormProps, type FormValues, useContentForm } from '@/components/admin/content-form';
import { contentTypes } from '@/components/admin/content-types';
import { Panel, TextAreaField, TextField } from '@/components/admin/fields';
import { MediaField } from '@/components/admin/media-picker';
import { adminFormLayout } from '@/layouts/admin-form-layout';

function CategoryForm(props: ContentFormProps<FormValues>) {
    const form = useContentForm(props);
    const { data, setData } = form;
    const errors = form.errors as Record<string, string>;

    return (
        <ContentForm
            props={props}
            form={form}
            plural={contentTypes.categories.plural}
            title={props.item ? data.name || 'Edit category' : 'New category'}
        >
            <Panel>
                <TextField id="name" label="Name" required value={data.name} onChange={(value) => setData('name', value)} error={errors.name} />
                <TextField
                    id="slug"
                    label="URL slug"
                    value={data.slug}
                    onChange={(value) => setData('slug', value)}
                    error={errors.slug}
                    hint="Leave empty to generate it from the name. Changing it changes the page address."
                />
                <TextAreaField
                    id="summary"
                    label="Summary"
                    rows={3}
                    maxLength={500}
                    value={data.summary}
                    onChange={(value) => setData('summary', value)}
                    error={errors.summary}
                />
                <TextAreaField
                    id="description"
                    label="Description"
                    rows={10}
                    markdown
                    value={data.description}
                    onChange={(value) => setData('description', value)}
                    error={errors.description}
                />
                <MediaField label="Image" value={data.image} onChange={(value) => setData('image', value)} error={errors.image_id} />
            </Panel>
        </ContentForm>
    );
}

CategoryForm.layout = adminFormLayout('categories');

export default CategoryForm;
