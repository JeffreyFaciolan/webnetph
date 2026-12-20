import { ContentForm, type ContentFormProps, type FormValues, useContentForm } from '@/components/admin/content-form';
import { contentTypes } from '@/components/admin/content-types';
import { Panel, TextAreaField, TextField } from '@/components/admin/fields';
import { MediaField } from '@/components/admin/media-picker';
import { adminFormLayout } from '@/layouts/admin-form-layout';

function TeamMemberForm(props: ContentFormProps<FormValues>) {
    const form = useContentForm(props);
    const { data, setData } = form;
    const errors = form.errors as Record<string, string>;

    return (
        <ContentForm
            props={props}
            form={form}
            seo={false}
            plural={contentTypes.team.plural}
            title={props.item ? data.name || 'Edit team member' : 'New team member'}
        >
            <Panel>
                <TextField id="name" label="Name" required value={data.name} onChange={(value) => setData('name', value)} error={errors.name} />
                <TextField
                    id="position"
                    label="Position"
                    value={data.position}
                    onChange={(value) => setData('position', value)}
                    error={errors.position}
                />
                <TextAreaField
                    id="bio"
                    label="Short bio"
                    rows={4}
                    maxLength={2000}
                    value={data.bio}
                    onChange={(value) => setData('bio', value)}
                    error={errors.bio}
                />
                <TextField
                    id="profile_url"
                    type="url"
                    label="Profile link"
                    placeholder="https://"
                    value={data.profile_url}
                    onChange={(value) => setData('profile_url', value)}
                    error={errors.profile_url}
                    hint="For example a LinkedIn profile."
                />
                <MediaField label="Photo" value={data.photo} onChange={(value) => setData('photo', value)} error={errors.photo_id} />
            </Panel>
        </ContentForm>
    );
}

TeamMemberForm.layout = adminFormLayout('team');

export default TeamMemberForm;
