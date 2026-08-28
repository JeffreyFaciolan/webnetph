import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type CmsModule, type CmsRole, type SharedData, type User } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { FormEvent } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: route('dashboard'),
    },
    {
        title: 'Access',
        href: route('admin.access.index'),
    },
];

type AccessUser = User & {
    cms_role_id: number | null;
    cms_role?: CmsRole | null;
    cms_modules: CmsModule[];
};

type AccessProps = {
    users: AccessUser[];
    roles: CmsRole[];
    modules: CmsModule[];
};

function Access({ users, roles, modules }: AccessProps) {
    const { flash } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Access" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <ShieldCheck className="size-4" />
                        Admin controls
                    </div>
                    <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">Content manager access</h1>
                    {flash?.success && (
                        <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                            {flash.success}
                        </p>
                    )}
                </div>

                <div className="grid gap-4">
                    {users.map((user) => (
                        <UserAccessCard key={user.id} user={user} roles={roles} modules={modules} />
                    ))}
                </div>
            </div>
        </>
    );
}

Access.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default Access;

function UserAccessCard({ user, roles, modules }: { user: AccessUser; roles: CmsRole[]; modules: CmsModule[] }) {
    const { data, setData, put, processing, errors } = useForm({
        cms_role_id: String(user.cms_role_id ?? ''),
        module_ids: user.cms_modules.map((module) => module.id),
    });

    const selectedRole = roles.find((role) => String(role.id) === data.cms_role_id);
    const isAdminRole = selectedRole?.slug === 'admin';

    function toggleModule(moduleId: number, checked: boolean) {
        setData('module_ids', checked ? [...data.module_ids, moduleId] : data.module_ids.filter((id) => id !== moduleId));
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        put(route('admin.access.update', user.id), { preserveScroll: true });
    }

    return (
        <form onSubmit={submit} className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
            <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)_100px] lg:items-start">
                <div className="min-w-0">
                    <p className="text-foreground truncate font-medium">{user.name}</p>
                    <p className="text-muted-foreground truncate text-sm">{user.email}</p>
                    <Badge variant="secondary" className="mt-3">
                        {user.cms_role?.name ?? 'No role'}
                    </Badge>
                </div>

                <div className="grid gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
                    <div className="grid gap-2">
                        <Label>Role</Label>
                        <Select value={data.cms_role_id} onValueChange={(value) => setData('cms_role_id', value)}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent>
                                {roles.map((role) => (
                                    <SelectItem key={role.id} value={String(role.id)}>
                                        {role.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.cms_role_id} />
                    </div>

                    <div className="grid gap-2">
                        <Label>Modules</Label>
                        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                            {modules.map((module) => {
                                const checked = isAdminRole || data.module_ids.includes(module.id);

                                return (
                                    <label key={module.id} className="border-border flex min-h-16 items-start gap-3 rounded-lg border p-3 text-sm">
                                        <Checkbox
                                            checked={checked}
                                            disabled={isAdminRole}
                                            onCheckedChange={(value) => toggleModule(module.id, Boolean(value))}
                                        />
                                        <span className="min-w-0">
                                            <span className="text-foreground block font-medium">{module.name}</span>
                                            <span className="text-muted-foreground mt-1 block text-xs leading-5">{module.description}</span>
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                        <InputError message={errors.module_ids} />
                    </div>
                </div>

                <Button type="submit" disabled={processing} className="w-full lg:w-auto">
                    Save
                </Button>
            </div>
        </form>
    );
}
