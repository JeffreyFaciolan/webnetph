import { cn } from '@/lib/utils';
import { type PublicationState } from '@/types';

const styles: Record<PublicationState, string> = {
    published: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300',
    scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
    draft: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300',
};

const labels: Record<PublicationState, string> = {
    published: 'Published',
    scheduled: 'Scheduled',
    draft: 'Draft',
};

export function StatusBadge({ state, className }: { state: PublicationState; className?: string }) {
    return (
        <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium', styles[state], className)}>{labels[state]}</span>
    );
}

export function formatDateTime(value: string | null | undefined) {
    if (!value) {
        return '—';
    }

    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}
