import { ContentForm, type ContentFormProps, type FormValues, useContentForm } from '@/components/admin/content-form';
import { contentTypes } from '@/components/admin/content-types';
import { Panel, TextAreaField, TextField, ToggleField } from '@/components/admin/fields';
import { GalleryField, MediaField } from '@/components/admin/media-picker';
import { adminFormLayout } from '@/layouts/admin-form-layout';
import { type Option } from '@/types';

type Props = ContentFormProps<FormValues> & { products: Option[]; industries: string[] };

function ProjectForm(props: Props) {
    const form = useContentForm(props);
    const { data, setData } = form;
    const errors = form.errors as Record<string, string>;
    const selected: number[] = data.product_ids ?? [];

    function toggleProduct(id: number, checked: boolean) {
        setData('product_ids', checked ? [...selected, id] : selected.filter((value) => value !== id));
    }

    return (
        <ContentForm
            props={props}
            form={form}
            plural={contentTypes.projects.plural}
            title={props.item ? data.title || 'Edit project' : 'New project'}
        >
            <Panel>
                <TextField
                    id="title"
                    label="Project title"
                    required
                    value={data.title}
                    onChange={(value) => setData('title', value)}
                    error={errors.title}
                />
                <TextField
                    id="slug"
                    label="URL slug"
                    value={data.slug}
                    onChange={(value) => setData('slug', value)}
                    error={errors.slug}
                    hint="Leave empty to generate it from the title."
                />
                <TextAreaField
                    id="summary"
                    label="Summary"
                    rows={3}
                    maxLength={500}
                    value={data.summary}
                    onChange={(value) => setData('summary', value)}
                    error={errors.summary}
                    hint="Shown on portfolio cards."
                />
            </Panel>

            <Panel title="Project details" description="Only publish client names and results you have permission to share.">
                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField
                        id="client_name"
                        label="Client"
                        value={data.client_name}
                        onChange={(value) => setData('client_name', value)}
                        error={errors.client_name}
                        hint="Leave empty to keep the client anonymous."
                    />
                    <TextField
                        id="industry"
                        label="Industry"
                        list="industry-options"
                        value={data.industry}
                        onChange={(value) => setData('industry', value)}
                        error={errors.industry}
                        hint="Used for the portfolio filter."
                    />
                    <datalist id="industry-options">
                        {props.industries.map((industry) => (
                            <option key={industry} value={industry} />
                        ))}
                    </datalist>
                    <TextField
                        id="completed_on"
                        type="date"
                        label="Completed on"
                        value={data.completed_on}
                        onChange={(value) => setData('completed_on', value)}
                        error={errors.completed_on}
                    />
                    <TextField
                        id="project_url"
                        type="url"
                        label="Project link"
                        placeholder="https://"
                        value={data.project_url}
                        onChange={(value) => setData('project_url', value)}
                        error={errors.project_url}
                    />
                </div>
            </Panel>

            <Panel title="Case study">
                <TextAreaField
                    id="challenge"
                    label="Challenge"
                    rows={6}
                    markdown
                    value={data.challenge}
                    onChange={(value) => setData('challenge', value)}
                    error={errors.challenge}
                />
                <TextAreaField
                    id="solution"
                    label="Solution"
                    rows={6}
                    markdown
                    value={data.solution}
                    onChange={(value) => setData('solution', value)}
                    error={errors.solution}
                />
                <TextAreaField
                    id="outcome"
                    label="Outcome"
                    rows={6}
                    markdown
                    value={data.outcome}
                    onChange={(value) => setData('outcome', value)}
                    error={errors.outcome}
                    hint="Use verified results only."
                />
            </Panel>

            <Panel title="Images">
                <MediaField label="Main image" value={data.image} onChange={(value) => setData('image', value)} error={errors.image_id} />
                <GalleryField label="Gallery" value={data.gallery ?? []} onChange={(value) => setData('gallery', value)} error={errors.gallery_ids} />
            </Panel>

            <Panel
                title="Related products and services"
                description="Linked items appear on the project page and drive the portfolio's service-area filter."
            >
                {props.products.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No products or services yet.</p>
                ) : (
                    <fieldset className="grid gap-2 sm:grid-cols-2">
                        <legend className="sr-only">Related products and services</legend>
                        {props.products.map((product) => (
                            <label key={product.value} className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    className="accent-primary size-4"
                                    checked={selected.includes(Number(product.value))}
                                    onChange={(event) => toggleProduct(Number(product.value), event.target.checked)}
                                />
                                <span>
                                    {product.label}
                                    {product.group && <span className="text-muted-foreground"> · {product.group}</span>}
                                </span>
                            </label>
                        ))}
                    </fieldset>
                )}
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

ProjectForm.layout = adminFormLayout('projects');

export default ProjectForm;
