import AppSidebarLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import CoachTabsLayoutTemplate from '@/layouts/app/coach-tabs-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

interface AppLayoutProps {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

export default function AppLayout({ children, breadcrumbs, ...props }: AppLayoutProps) {
    const { auth } = usePage<SharedData>().props;
    const user = auth.user;

    // Coaches with no granted CMS modules only ever need their own handful
    // of sections, so they get the tab layout. A coach who has also been
    // granted module access (content pages, branding, etc. — see
    // hasModule() in app-sidebar.tsx) keeps the sidebar so those links
    // stay reachable.
    const isCoachOnly = user?.role === 'coach' && (user.cms_modules ?? []).length === 0;

    const Template = isCoachOnly ? CoachTabsLayoutTemplate : AppSidebarLayoutTemplate;

    return (
        <Template breadcrumbs={breadcrumbs} {...props}>
            {children}
        </Template>
    );
}
