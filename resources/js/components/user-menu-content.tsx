import AppearanceToggleTab from '@/components/appearance-tabs';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { type User } from '@/types';
import { Link, useForm } from '@inertiajs/react';
import { KeyRound, LogOut, Palette } from 'lucide-react';
import { FormEventHandler, useRef, useState } from 'react';

interface UserMenuContentProps {
    user: User;
}

export function UserMenuContent({ user }: UserMenuContentProps) {
    const cleanup = useMobileNavigation();
    const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);
    const { data, setData, errors, put, reset, processing, clearErrors } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (event) => {
        event.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setPasswordDialogOpen(false);
            },
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    const updatePasswordDialog = (open: boolean) => {
        setPasswordDialogOpen(open);

        if (!open) {
            reset();
            clearErrors();
        }
    };

    return (
        <>
            <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <UserInfo user={user} showEmail={true} />
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
                <DropdownMenuLabel className="text-popover-foreground flex items-center gap-2 px-2 py-1.5 text-sm font-normal">
                    <Palette className="size-4" />
                    Appearance
                </DropdownMenuLabel>
                <div className="px-2 pb-2">
                    <AppearanceToggleTab className="grid w-full grid-cols-3 rounded-xl [&_button]:justify-center [&_button]:px-2 [&_span]:text-xs" />
                </div>
                <DropdownMenuItem
                    onSelect={(event) => {
                        event.preventDefault();
                        cleanup();
                        setPasswordDialogOpen(true);
                    }}
                >
                    <KeyRound className="mr-2" />
                    Change password
                </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link className="block w-full" method="post" href={route('logout')} as="button" onClick={cleanup}>
                    <LogOut className="mr-2" />
                    Log out
                </Link>
            </DropdownMenuItem>
            <Dialog open={passwordDialogOpen} onOpenChange={updatePasswordDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Change password</DialogTitle>
                        <DialogDescription>Update the password used to sign in to your account.</DialogDescription>
                    </DialogHeader>

                    <form onSubmit={updatePassword} className="space-y-5">
                        <div className="grid gap-2">
                            <Label htmlFor="menu_current_password">Current password</Label>
                            <Input
                                id="menu_current_password"
                                ref={currentPasswordInput}
                                value={data.current_password}
                                onChange={(event) => setData('current_password', event.target.value)}
                                type="password"
                                autoComplete="current-password"
                                placeholder="Current password"
                            />
                            <InputError message={errors.current_password} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="menu_password">New password</Label>
                            <Input
                                id="menu_password"
                                ref={passwordInput}
                                value={data.password}
                                onChange={(event) => setData('password', event.target.value)}
                                type="password"
                                autoComplete="new-password"
                                placeholder="New password"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="menu_password_confirmation">Confirm password</Label>
                            <Input
                                id="menu_password_confirmation"
                                value={data.password_confirmation}
                                onChange={(event) => setData('password_confirmation', event.target.value)}
                                type="password"
                                autoComplete="new-password"
                                placeholder="Confirm password"
                            />
                            <InputError message={errors.password_confirmation} />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => updatePasswordDialog(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing}>
                                Save password
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
