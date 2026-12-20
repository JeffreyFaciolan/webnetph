import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { type ReactNode } from 'react';

export function Container({ children, className }: { children: ReactNode; className?: string }) {
    return <div className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}>{children}</div>;
}

export function Section({
    children,
    className,
    labelledBy,
    muted = false,
}: {
    children: ReactNode;
    className?: string;
    labelledBy?: string;
    muted?: boolean;
}) {
    return (
        <section aria-labelledby={labelledBy} className={cn('py-16 sm:py-20', muted && 'bg-neutral-50 dark:bg-neutral-900/40', className)}>
            <Container>{children}</Container>
        </section>
    );
}

export function SectionHeading({
    id,
    title,
    intro,
    action,
}: {
    id?: string;
    title: string;
    intro?: string | null;
    action?: { label: string; href: string };
}) {
    return (
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
                <h2 id={id} className="text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                    {title}
                </h2>
                {intro && <p className="mt-3 text-lg leading-8 text-neutral-600 dark:text-neutral-300">{intro}</p>}
            </div>
            {action && (
                <Link href={action.href} className="text-brand inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold hover:underline">
                    {action.label}
                    <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            )}
        </div>
    );
}

/**
 * Title band at the top of inner pages.
 */
export function PageHeader({
    title,
    intro,
    eyebrow,
    breadcrumbs,
    children,
}: {
    title: string;
    intro?: string | null;
    eyebrow?: string | null;
    breadcrumbs?: { label: string; href?: string }[];
    children?: ReactNode;
}) {
    return (
        <header className="border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
            <Container className="py-12 sm:py-16">
                {breadcrumbs && breadcrumbs.length > 0 && (
                    <nav aria-label="Breadcrumb" className="mb-6">
                        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">
                            {breadcrumbs.map((crumb, index) => (
                                <li key={index} className="flex items-center gap-1.5">
                                    {index > 0 && <span aria-hidden="true">/</span>}
                                    {crumb.href ? (
                                        <Link href={crumb.href} className="hover:text-neutral-950 hover:underline dark:hover:text-white">
                                            {crumb.label}
                                        </Link>
                                    ) : (
                                        <span aria-current="page" className="text-neutral-700 dark:text-neutral-200">
                                            {crumb.label}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ol>
                    </nav>
                )}
                {eyebrow && <p className="text-brand mb-3 text-sm font-semibold tracking-wide uppercase">{eyebrow}</p>}
                <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-balance text-neutral-950 sm:text-5xl dark:text-white">{title}</h1>
                {intro && <p className="mt-5 max-w-3xl text-lg leading-8 text-neutral-600 dark:text-neutral-300">{intro}</p>}
                {children}
            </Container>
        </header>
    );
}

export function EmptyState({ children }: { children: ReactNode }) {
    return (
        <p className="rounded-lg border border-dashed border-neutral-300 px-6 py-12 text-center text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
            {children}
        </p>
    );
}
