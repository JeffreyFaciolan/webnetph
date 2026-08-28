import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type CmsModule, type CmsRole, type SharedData, type User } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Save, Trash2, UserPlus, Users } from 'lucide-react';
import { FormEvent } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Users', href: route('admin.users.index') },
];

type ManagedUser = User & {
    cms_role_id: number | null;
    cms_role?: CmsRole | null;
    cms_modules: CmsModule[];
};

type UsersProps = {
    users: ManagedUser[];
    roles: CmsRole[];
    modules: CmsModule[];
};

function UserManager({ users, roles, modules }: UsersProps) {
    const { auth, flash } = usePage<SharedData>().props;
    const defaultRoleId = String(roles.find((role) => role.slug === 'content-manager')?.id ?? roles[0]?.id ?? '');

    return (
        <>
            <Head title="Users" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <Users className="size-4" />
                        Admin controls
                    </div>
                    <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-normal">User manager</h1>
                    {flash?.success && (
                        <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                            {flash.success}
                        </p>
                    )}
                </div>

                <CreateUserForm roles={roles} modules={modules} defaultRoleId={defaultRoleId} />

                <section className="grid gap-4">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="text-base font-semibold">CMS users</h2>
                        <Badge variant="outline">{users.length} total</Badge>
                    </div>
                    {users.map((user) => (
                        <ManagedUserCard key={user.id} user={user} roles={roles} modules={modules} currentUserId={auth.user?.id ?? null} />
                    ))}
                </section>
            </div>
        </>
    );
}

UserManager.layout = (page: React.ReactNode) => <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;

export default UserManager;

function CreateUserForm({ roles, modules, defaultRoleId }: { roles: CmsRole[]; modules: CmsModule[]; defaultRoleId: string }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        cms_role_id: defaultRoleId,
        module_ids: [] as number[],
    });

    const selectedRole = roles.find((role) => String(role.id) === data.cms_role_id);
    const isAdminRole = selectedRole?.slug === 'admin';

    function toggleModule(moduleId: number, checked: boolean) {
        setData('module_ids', checked ? Array.from(new Set([...data.module_ids, moduleId])) : data.module_ids.filter((id) => id !== moduleId));
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        post(route('admin.users.store'), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    }

    return (
        <form onSubmit={submit} className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
                <UserPlus className="size-4" />
                New account
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
                <div className="grid gap-4 md:grid-cols-2">
                    <Field label="Name" error={errors.name}>
                        <Input value={data.name} onChange={(event) => setData('name', event.target.value)} />
                    </Field>
                    <Field label="Email" error={errors.email}>
                        <Input type="email" value={data.email} onChange={(event) => setData('email', event.target.value)} />
                    </Field>
                    <Field label="Temporary password" error={errors.password}>
                        <Input type="password" value={data.password} onChange={(event) => setData('password', event.target.value)} />
                    </Field>
                    <Field label="Role" error={errors.cms_role_id}>
                        <RoleSelect roles={roles} value={data.cms_role_id} onChange={(value) => setData('cms_role_id', value)} />
                    </Field>
                    <ModulePicker
                        modules={modules}
                        selectedIds={data.module_ids}
                        isAdminRole={isAdminRole}
                        onToggle={toggleModule}
                        error={errors.module_ids}
                    />
                </div>
                <Button type="submit" disabled={processing} className="h-10 w-full self-end lg:w-auto">
                    <UserPlus />
                    Create user
                </Button>
            </div>
        </form>
    );
}

function ManagedUserCard({
    user,
    roles,
    modules,
    currentUserId,
}: {
    user: ManagedUser;
    roles: CmsRole[];
    modules: CmsModule[];
    currentUserId: number | null;
}) {
    const { data, setData, put, processing, errors } = useForm({
        name: user.name,
        email: user.email,
        password: '',
        cms_role_id: String(user.cms_role_id ?? ''),
        module_ids: user.cms_modules.map((module) => module.id),
    });

    const selectedRole = roles.find((role) => String(role.id) === data.cms_role_id);
    const isAdminRole = selectedRole?.slug === 'admin';
    const isCurrentUser = currentUserId === user.id;

    function toggleModule(moduleId: number, checked: boolean) {
        setData('module_ids', checked ? Array.from(new Set([...data.module_ids, moduleId])) : data.module_ids.filter((id) => id !== moduleId));
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        put(route('admin.users.update', user.id), { preserveScroll: true });
    }

    function deleteUser() {
        if (isCurrentUser || !window.confirm(`Delete ${user.name}?`)) {
            return;
        }

        router.delete(route('admin.users.destroy', user.id), { preserveScroll: true });
    }

    return (
        <form onSubmit={submit} className="border-sidebar-border/70 bg-background dark:border-sidebar-border rounded-lg border p-4">
            <div className="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)_110px] xl:items-start">
                <div className="min-w-0">
                    <p className="text-foreground truncate font-medium">{user.name}</p>
                    <p className="text-muted-foreground truncate text-sm">{user.email}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <Badge variant="secondary">{user.cms_role?.name ?? 'No role'}</Badge>
                        {isCurrentUser && <Badge variant="outline">Current user</Badge>}
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <Field label="Name" error={errors.name}>
                        <Input value={data.name} onChange={(event) => setData('name', event.target.value)} />
                    </Field>
                    <Field label="Email" error={errors.email}>
                        <Input type="email" value={data.email} onChange={(event) => setData('email', event.target.value)} />
                    </Field>
                    <Field label="New password" error={errors.password}>
                        <Input
                            type="password"
                            value={data.password}
                            onChange={(event) => setData('password', event.target.value)}
                            placeholder="Leave blank to keep current"
                        />
                    </Field>
                    <Field label="Role" error={errors.cms_role_id}>
                        <RoleSelect roles={roles} value={data.cms_role_id} onChange={(value) => setData('cms_role_id', value)} />
                    </Field>
                    <ModulePicker
                        modules={modules}
                        selectedIds={data.module_ids}
                        isAdminRole={isAdminRole}
                        onToggle={toggleModule}
                        error={errors.module_ids}
                    />
                </div>

                <div className="grid gap-2">
                    <Button type="submit" disabled={processing} className="w-full">
                        <Save />
                        Save
                    </Button>
                    <Button type="button" variant="destructive" disabled={isCurrentUser} onClick={deleteUser} className="w-full">
                        <Trash2 />
                        Delete
                    </Button>
                </div>
            </div>
            {errors.user && <InputError message={errors.user} className="mt-3" />}
        </form>
    );
}

function RoleSelect({ roles, value, onChange }: { roles: CmsRole[]; value: string; onChange: (value: string) => void }) {
    return (
        <Select value={value} onValueChange={onChange}>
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
    );
}

function ModulePicker({
    modules,
    selectedIds,
    isAdminRole,
    onToggle,
    error,
}: {
    modules: CmsModule[];
    selectedIds: number[];
    isAdminRole: boolean;
    onToggle: (moduleId: number, checked: boolean) => void;
    error?: string;
}) {
    return (
        <div className="grid gap-2 md:col-span-2">
            <Label>Modules</Label>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
                {modules.map((module) => {
                    const checked = isAdminRole || selectedIds.includes(module.id);

                    return (
                        <label key={module.id} className="border-border flex min-h-16 items-start gap-3 rounded-lg border p-3 text-sm">
                            <Checkbox checked={checked} disabled={isAdminRole} onCheckedChange={(value) => onToggle(module.id, Boolean(value))} />
                            <span className="min-w-0">
                                <span className="text-foreground block font-medium">{module.name}</span>
                                <span className="text-muted-foreground mt-1 block text-xs leading-5">{module.description}</span>
                            </span>
                        </label>
                    );
                })}
            </div>
            {isAdminRole && <p className="text-muted-foreground text-xs">Admin users automatically receive all active modules.</p>}
            <InputError message={error} />
        </div>
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <div className="grid gap-2">
            <Label>{label}</Label>
            {children}
            <InputError message={error} />
        </div>
    );
}
