import { FlashMessages } from '@/components/admin/flash-messages';
import AppSidebarLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { type BreadcrumbItem } from '@/types';

interface AppLayoutProps {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

/**
 * Admin CMS shell (sidebar + breadcrumbs + flash messages).
 */
export default function AppLayout({ children, breadcrumbs, ...props }: AppLayoutProps) {
    return (
        <AppSidebarLayoutTemplate breadcrumbs={breadcrumbs} {...props}>
            <FlashMessages />
            {children}
        </AppSidebarLayoutTemplate>
    );
}
