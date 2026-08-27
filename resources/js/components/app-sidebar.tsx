import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    BadgeDollarSign,
    BookOpen,
    CalendarClock,
    Dumbbell,
    FileText,
    Folder,
    GraduationCap,
    Inbox,
    Landmark,
    LayoutGrid,
    Palette,
    Settings,
    ShieldCheck,
    Star,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        url: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: 'Documentation',
        url: 'https://laravel.com/docs/starter-kits',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const user = auth.user;
    const isAdmin = user?.role === 'admin';
    const isCoach = user?.role === 'coach';
    // Admins implicitly hold every module; content managers only get what was granted.
    const hasModule = (slug: string) => isAdmin || (user?.cms_modules ?? []).some((module) => module.slug === slug);

    const mainNavItems: NavItem[] = [
        {
            title: 'Dashboard',
            url: route('dashboard'),
            icon: LayoutGrid,
        },
        ...(isCoach
            ? [
                  {
                      title: 'Coach Profile',
                      url: route('coach.profile.edit'),
                      icon: Dumbbell,
                  },
                  {
                      title: 'Availability',
                      url: route('coach.availability.edit'),
                      icon: CalendarClock,
                  },
                  {
                      title: 'Bookings',
                      url: route('coach.bookings.index'),
                      icon: FileText,
                  },
                  {
                      title: 'Reviews',
                      url: route('coach.reviews.index'),
                      icon: Star,
                  },
                  {
                      title: 'Billing',
                      url: route('coach.billing.index'),
                      icon: BadgeDollarSign,
                  },
              ]
            : []),
        ...(isAdmin
            ? [
                  {
                      title: 'Users',
                      url: route('admin.users.index'),
                      icon: Users,
                  },
                  {
                      title: 'Coaches',
                      url: route('admin.coaches.index'),
                      icon: Dumbbell,
                  },
                  {
                      title: 'Reviews',
                      url: route('admin.reviews.index'),
                      icon: Star,
                  },
                  {
                      title: 'Payments',
                      url: route('admin.payments.index'),
                      icon: BadgeDollarSign,
                  },
                  {
                      title: 'Plans',
                      url: route('admin.plans.index'),
                      icon: BadgeDollarSign,
                  },
                  {
                      title: 'Payment Methods',
                      url: route('admin.payment-methods.index'),
                      icon: Landmark,
                  },
                  {
                      title: 'Access',
                      url: route('admin.access.index'),
                      icon: ShieldCheck,
                  },
              ]
            : []),
        ...(hasModule('ojt-programs')
            ? [
                  {
                      title: 'OJT Programs',
                      url: route('admin.programs.index'),
                      icon: GraduationCap,
                  },
              ]
            : []),
        ...(hasModule('inquiries')
            ? [
                  {
                      title: 'Inquiries',
                      url: route('admin.inquiries.index'),
                      icon: Inbox,
                  },
              ]
            : []),
        ...(hasModule('content-pages')
            ? [
                  {
                      title: 'Pages',
                      url: route('admin.pages.index'),
                      icon: FileText,
                  },
              ]
            : []),
        ...(hasModule('branding')
            ? [
                  {
                      title: 'Branding',
                      url: route('admin.branding.edit'),
                      icon: Palette,
                  },
              ]
            : []),
        ...(isAdmin
            ? [
                  {
                      title: 'Settings',
                      url: route('admin.settings.edit'),
                      icon: Settings,
                  },
              ]
            : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={route('dashboard')} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}