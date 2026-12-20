import { ContentForm, type ContentFormProps, type FormValues, useContentForm } from '@/components/admin/content-form';
import { contentTypes } from '@/components/admin/content-types';
import { Panel, SelectField, TextAreaField, TextField, ToggleField } from '@/components/admin/fields';
import { GalleryField, MediaField } from '@/components/admin/media-picker';
import { adminFormLayout } from '@/layouts/admin-form-layout';
import { type Option } from '@/types';
import { Link } from '@inertiajs/react';

type Props = ContentFormProps<FormValues> & { categories: Option[]; types: Option[] };

function ProductForm(props: Props) {
    const form = useContentForm(props);
    const { data, setData } = form;
    const errors = form.errors as Record<string, string>;

    return (
        <ContentForm
            props={props}
            form={form}
            plural={contentTypes.products.plural}
            title={props.item ? data.title || 'Edit item' : 'New product or service'}
        >
            <Panel>
                <TextField id="title" label="Title" required value={data.title} onChange={(value) => setData('title', value)} error={errors.title} />
                <div className="grid gap-5 sm:grid-cols-2">
                    <SelectField
                        id="product_category_id"
                        label="Category"
                        required
                        placeholder="Choose a category"
                        options={props.categories}
                        value={data.product_category_id}
                        onChange={(value) => setData('product_category_id', value ? Number(value) : null)}
                        error={errors.product_category_id}
                        hint={
                            props.categories.length === 0 ? (
                                <>
                                    No categories yet —{' '}
                                    <Link href={route('admin.categories.create')} className="underline">
                                        create one first
                                    </Link>
                                    .
                                </>
                            ) : undefined
                        }
                    />
                    <SelectField
                        id="type"
                        label="Type"
                        required
                        options={props.types}
                        value={data.type}
                        onChange={(value) => setData('type', value)}
                        error={errors.type}
                    />
                </div>
                <TextField
                    id="slug"
                    label="URL slug"
                    value={data.slug}
                    onChange={(value) => setData('slug', value)}
                    error={errors.slug}
                    hint="Lowercase words separated by hyphens. Leave empty to generate it from the title."
                />
                <TextAreaField
                    id="summary"
                    label="Summary"
                    rows={3}
                    maxLength={500}
                    value={data.summary}
                    onChange={(value) => setData('summary', value)}
                    error={errors.summary}
                    hint="Shown on cards and in search results."
                />
                <TextAreaField
                    id="body"
                    label="Description"
                    rows={14}
                    markdown
                    value={data.body}
                    onChange={(value) => setData('body', value)}
                    error={errors.body}
                />
            </Panel>

            <Panel title="Images">
                <MediaField label="Main image" value={data.image} onChange={(value) => setData('image', value)} error={errors.image_id} />
                <GalleryField label="Gallery" value={data.gallery ?? []} onChange={(value) => setData('gallery', value)} error={errors.gallery_ids} />
            </Panel>

            <Panel title="Display">
                <ToggleField
                    id="is_featured"
                    label="Feature on the home page"
                    checked={!!data.is_featured}
                    onChange={(value) => setData('is_featured', value)}
                />
            </Panel>
        </ContentForm>
    );
}

ProductForm.layout = adminFormLayout('products');

export default ProductForm;
