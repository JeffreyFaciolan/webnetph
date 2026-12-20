import { SelectField, TextField } from '@/components/admin/fields';
import { AdminPageHeader, adminTitle } from '@/components/admin/page-header';
import { formatDateTime } from '@/components/admin/status-badge';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { type Option } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';

type StaffUser = {
    id: number;
    name: string;
    email: string;
    role: string;
    status: string;
    last_login_at: string | null;
    created_at: string | null;
    is_self: boolean;
};

type Props = { users: StaffUser[]; roles: Option[] };

const statuses: Option[] = [
    { value: 'active', label: 'Active' },
    { value: 'suspended', label: 'Suspended (cannot sign in)' },
];

function Users({ users, roles }: Props) {
    const [editing, setEditing] = useState<StaffUser | 'new' | null>(null);
    const { errors } = usePage().props as { errors: Record<string, string> };
    const roleLabel = (value: string) => roles.find((role) => role.value === value)?.label ?? value;

    return (
        <>
            <Head title={adminTitle('Users')} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <AdminPageHeader
                    title="Users"
                    description="Admins manage everything, including users, site settings and deletions. Editors create, edit, preview, publish and reorder content and handle inquiries."
                    actions={
                        <Button onClick={() => setEditing('new')}>
                            <Plus />
                            Add user
                        </Button>
                    }
                />
                <InputError message={errors.user} />

                <div className="bg-card border-border overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <caption className="sr-only">Staff accounts</caption>
                        <thead className="text-muted-foreground border-border border-b text-left text-xs uppercase">
                            <tr>
                                <th scope="col" className="px-4 py-3 font-medium">
                                    Name
                                </th>
                                <th scope="col" className="px-4 py-3 font-medium">
                                    Role
                                </th>
                                <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">
                                    Last sign-in
                                </th>
                                <th scope="col" className="px-4 py-3 text-right font-medium">
                                    <span className="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id} className="border-border border-b last:border-0">
                                    <td className="px-4 py-3">
                                        <p className="font-medium">
                                            {user.name} {user.is_self && <span className="text-muted-foreground text-xs font-normal">(you)</span>}
                                        </p>
                                        <p className="text-muted-foreground text-xs">{user.email}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        {roleLabel(user.role)}
                                        {user.status === 'suspended' && (
                                            <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-800 dark:bg-red-950 dark:text-red-300">
                                                Suspended
                                            </span>
                                        )}
                                    </td>
                                    <td className="text-muted-foreground hidden px-4 py-3 text-xs md:table-cell">
                                        {user.last_login_at ? formatDateTime(user.last_login_at) : 'Never'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-1">
                                            <Button size="sm" variant="ghost" onClick={() => setEditing(user)}>
                                                <Pencil />
                                                Edit<span className="sr-only"> {user.name}</span>
                                            </Button>
                                            {!user.is_self && (
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() =>
                                                        window.confirm(`Delete the account for ${user.name}? Content they created is kept.`) &&
                                                        router.delete(route('admin.users.destroy', user.id), { preserveScroll: true })
                                                    }
                                                >
                                                    <Trash2 />
                                                    <span className="sr-only">Delete {user.name}</span>
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {editing && <UserDialog user={editing === 'new' ? null : editing} roles={roles} onClose={() => setEditing(null)} />}
        </>
    );
}

function UserDialog({ user, roles, onClose }: { user: StaffUser | null; roles: Option[]; onClose: () => void }) {
    const form = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        role: user?.role ?? 'editor',
        status: user?.status ?? 'active',
        password: '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        const options = { preserveScroll: true, onSuccess: onClose };
        if (user) {
            form.put(route('admin.users.update', user.id), options);
        } else {
            form.post(route('admin.users.store'), options);
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{user ? `Edit ${user.name}` : 'Add user'}</DialogTitle>
                    <DialogDescription>
                        {user
                            ? 'Leave the password empty to keep the current one.'
                            : 'The new person can sign in straight away with this email and password.'}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <TextField
                        id="user-name"
                        label="Name"
                        required
                        value={form.data.name}
                        onChange={(value) => form.setData('name', value)}
                        error={form.errors.name}
                        autoComplete="off"
                    />
                    <TextField
                        id="user-email"
                        label="Email"
                        type="email"
                        required
                        value={form.data.email}
                        onChange={(value) => form.setData('email', value)}
                        error={form.errors.email}
                        autoComplete="off"
                    />
                    <SelectField
                        id="user-role"
                        label="Role"
                        options={roles}
                        value={form.data.role}
                        onChange={(value) => form.setData('role', value)}
                        error={form.errors.role}
                    />
                    {user && !user.is_self && (
                        <SelectField
                            id="user-status"
                            label="Status"
                            options={statuses}
                            value={form.data.status}
                            onChange={(value) => form.setData('status', value)}
                            error={form.errors.status}
                        />
                    )}
                    <TextField
                        id="user-password"
                        label={user ? 'New password (optional)' : 'Password'}
                        type="password"
                        required={!user}
                        value={form.data.password}
                        onChange={(value) => form.setData('password', value)}
                        error={form.errors.password}
                        autoComplete="new-password"
                    />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {user ? 'Save changes' : 'Create account'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

Users.layout = (page: React.ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Dashboard', href: route('admin.dashboard') },
            { title: 'Users', href: route('admin.users.index') },
        ]}
    >
        {page}
    </AppLayout>
);

export default Users;
