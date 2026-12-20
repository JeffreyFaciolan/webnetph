import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

function pathOf(url: string) {
    try {
        return new URL(url, 'http://localhost').pathname.replace(/\/$/, '');
    } catch {
        return url;
    }
}

export function NavMain({ items = [], label = 'Platform' }: { items: NavItem[]; label?: string }) {
    const page = usePage();
    const current = pathOf(page.url.split('?')[0]);
    const dashboard = pathOf(route('admin.dashboard'));

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>{label}</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => {
                    const itemPath = pathOf(item.url);
                    // Dashboard is the /admin prefix, so it only matches exactly.
                    const isActive = itemPath === dashboard ? current === itemPath : current === itemPath || current.startsWith(`${itemPath}/`);

                    return (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                                <Link href={item.url} prefetch aria-current={isActive ? 'page' : undefined}>
                                    {item.icon && <item.icon />}
                                    <span>{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
