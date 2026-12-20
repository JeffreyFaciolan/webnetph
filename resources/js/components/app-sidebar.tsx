import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavGroup, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    Briefcase,
    ExternalLink,
    FileText,
    FolderTree,
    Handshake,
    ImageIcon,
    Inbox,
    LayoutGrid,
    Package,
    Settings,
    Users,
    UsersRound,
} from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;

    const groups: NavGroup[] = [
        {
            title: 'Overview',
            items: [
                { title: 'Dashboard', url: route('admin.dashboard'), icon: LayoutGrid },
                { title: 'Inquiries', url: route('admin.inquiries.index'), icon: Inbox },
            ],
        },
        {
            title: 'Content',
            items: [
                { title: 'Pages', url: route('admin.pages.index'), icon: FileText },
                { title: 'Categories', url: route('admin.categories.index'), icon: FolderTree },
                { title: 'Products & services', url: route('admin.products.index'), icon: Package },
                { title: 'Portfolio', url: route('admin.projects.index'), icon: Briefcase },
                { title: 'Partners', url: route('admin.partners.index'), icon: Handshake },
                { title: 'Team', url: route('admin.team.index'), icon: UsersRound },
                { title: 'Media library', url: route('admin.media.index'), icon: ImageIcon },
            ],
        },
        ...(auth.can.manageUsers || auth.can.manageSettings
            ? [
                  {
                      title: 'Administration',
                      items: [
                          ...(auth.can.manageSettings ? [{ title: 'Site settings', url: route('admin.settings.edit'), icon: Settings }] : []),
                          ...(auth.can.manageUsers ? [{ title: 'Users', url: route('admin.users.index'), icon: Users }] : []),
                      ],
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
                            <Link href={route('admin.dashboard')} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {groups.map((group) => (
                    <NavMain key={group.title} label={group.title} items={group.items} />
                ))}
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild tooltip="View website">
                            <a href={route('home')} target="_blank" rel="noopener noreferrer">
                                <ExternalLink />
                                <span>View website</span>
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
