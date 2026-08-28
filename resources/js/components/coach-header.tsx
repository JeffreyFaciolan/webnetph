import AppLogo from '@/components/app-logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { userAvatarUrl } from '@/lib/user-avatar';
import { cn } from '@/lib/utils';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { BadgeDollarSign, CalendarClock, Dumbbell, FileText, LayoutGrid, Star } from 'lucide-react';

const coachNavItems: NavItem[] = [
    { title: 'Dashboard', url: route('dashboard'), icon: LayoutGrid },
    { title: 'Coach Profile', url: route('coach.profile.edit'), icon: Dumbbell },
    { title: 'Availability', url: route('coach.availability.edit'), icon: CalendarClock },
    { title: 'Bookings', url: route('coach.bookings.index'), icon: FileText },
    { title: 'Reviews', url: route('coach.reviews.index'), icon: Star },
    { title: 'Billing', url: route('coach.billing.index'), icon: BadgeDollarSign },
];

function pathOf(url: string) {
    try {
        return new URL(url, window.location.origin).pathname;
    } catch {
        return url;
    }
}

/**
 * Top navigation for the coach experience: a slim header plus a row of
 * section tabs, replacing the sidebar. Coaches only ever have a handful of
 * sections, so tabs fit on one row and scroll horizontally on narrow
 * screens instead of needing an off-canvas menu.
 */
export function CoachHeader() {
    const page = usePage<SharedData>();
    const { auth } = page.props;
    const user = auth.user;
    const getInitials = useInitials();
    const currentPath = page.url.split('?')[0];

    return (
        <div className="border-sidebar-border/80 bg-background border-b">
            <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
                <Link href={route('dashboard')} prefetch className="flex min-w-0 shrink-0 items-center">
                    <AppLogo />
                </Link>

                {user && (
                    <div className="ml-auto flex items-center">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="size-10 rounded-full p-1">
                                    <Avatar className="size-8 overflow-hidden rounded-full">
                                        <AvatarImage src={userAvatarUrl(user)} alt={user.name} />
                                        <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground rounded-lg">
                                            {getInitials(user.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end">
                                <UserMenuContent user={user} />
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )}
            </div>

            <nav aria-label="Coach navigation" className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2">
                {coachNavItems.map((item) => {
                    const isActive = pathOf(item.url) === currentPath;

                    return (
                        <Link
                            key={item.title}
                            href={item.url}
                            prefetch
                            className={cn(
                                'flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                                isActive
                                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                                    : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                            )}
                        >
                            {item.icon && <item.icon className="size-4" />}
                            {item.title}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
