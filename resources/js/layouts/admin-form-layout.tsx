import { contentTypes } from '@/components/admin/content-types';
import AppLayout from '@/layouts/app-layout';
import { type ReactElement } from 'react';

/**
 * Persistent admin layout with "Dashboard / <Type> / Edit" breadcrumbs.
 */
export function adminFormLayout(type: string) {
    const AdminFormLayout = (page: ReactElement<{ routeName: string; item: { id: number } | null }>) => (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: route('admin.dashboard') },
                { title: contentTypes[type].plural, href: route(`admin.${page.props.routeName}.index`) },
                { title: page.props.item ? 'Edit' : 'New', href: '#' },
            ]}
        >
            {page}
        </AppLayout>
    );

    return AdminFormLayout;
}
