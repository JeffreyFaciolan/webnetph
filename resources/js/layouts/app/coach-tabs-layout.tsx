import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { CoachHeader } from '@/components/coach-header';
import { type BreadcrumbItem } from '@/types';

interface CoachTabsLayoutProps {
    children: React.ReactNode;
    // Accepted for interface parity with the sidebar layout; the tab row
    // itself communicates location, so a separate breadcrumb trail would
    // just be duplicate chrome here.
    breadcrumbs?: BreadcrumbItem[];
}

export default function CoachTabsLayout({ children }: CoachTabsLayoutProps) {
    return (
        <AppShell variant="header">
            <CoachHeader />
            <AppContent variant="header">{children}</AppContent>
        </AppShell>
    );
}
