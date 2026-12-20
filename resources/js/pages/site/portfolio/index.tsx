import { ProjectCard } from '@/components/site/cards';
import { EmptyState, PageHeader, Section } from '@/components/site/section';
import { Seo } from '@/components/site/seo';
import { siteLayout } from '@/layouts/site-layout';
import { type Paginated, type ProjectCard as Project, type Seo as SeoData } from '@/types';
import { Link, router } from '@inertiajs/react';
import { Search, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

type Filters = { q: string; industry: string; category: string };

type Props = {
    projects: Paginated<Project>;
    filters: Filters;
    industries: string[];
    categories: { name: string; slug: string }[];
    seo: SeoData;
};

const controlClass =
    'block w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/30 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white';

function PortfolioIndex({ projects, filters, industries, categories, seo }: Props) {
    const [values, setValues] = useState<Filters>(filters);
    const hasFilters = Boolean(filters.q || filters.industry || filters.category);

    function apply(next: Filters) {
        const query = Object.fromEntries(Object.entries(next).filter(([, value]) => value !== ''));
        router.get(route('portfolio.index'), query, { preserveState: true, preserveScroll: true, replace: true });
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        apply(values);
    }

    function change(key: keyof Filters, value: string) {
        const next = { ...values, [key]: value };
        setValues(next);

        // Selects apply immediately; the search box applies on submit.
        if (key !== 'q') {
            apply(next);
        }
    }

    return (
        <>
            <Seo seo={seo} />
            <PageHeader title="Portfolio" breadcrumbs={[{ label: 'Home', href: route('home') }, { label: 'Portfolio' }]} />

            <Section>
                <form
                    role="search"
                    aria-label="Filter projects"
                    onSubmit={submit}
                    className="mb-10 grid gap-4 rounded-xl border border-neutral-200 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] dark:border-neutral-800"
                >
                    <div className="grid gap-1.5">
                        <label htmlFor="q" className="text-sm font-medium">
                            Search
                        </label>
                        <input
                            id="q"
                            type="search"
                            value={values.q}
                            onChange={(e) => change('q', e.target.value)}
                            placeholder="Project, client or industry"
                            className={controlClass}
                        />
                    </div>
                    {industries.length > 0 && (
                        <div className="grid gap-1.5">
                            <label htmlFor="industry" className="text-sm font-medium">
                                Industry
                            </label>
                            <select
                                id="industry"
                                value={values.industry}
                                onChange={(e) => change('industry', e.target.value)}
                                className={controlClass}
                            >
                                <option value="">All industries</option>
                                {industries.map((industry) => (
                                    <option key={industry} value={industry}>
                                        {industry}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                    {categories.length > 0 && (
                        <div className="grid gap-1.5">
                            <label htmlFor="category" className="text-sm font-medium">
                                Service area
                            </label>
                            <select
                                id="category"
                                value={values.category}
                                onChange={(e) => change('category', e.target.value)}
                                className={controlClass}
                            >
                                <option value="">All service areas</option>
                                {categories.map((category) => (
                                    <option key={category.slug} value={category.slug}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                    <div className="flex items-end gap-2">
                        <button
                            type="submit"
                            className="bg-brand text-brand-foreground inline-flex h-[42px] items-center gap-2 rounded-md px-4 text-sm font-semibold hover:opacity-90"
                        >
                            <Search className="size-4" aria-hidden="true" />
                            Search
                        </button>
                        {hasFilters && (
                            <Link
                                href={route('portfolio.index')}
                                preserveScroll
                                className="inline-flex h-[42px] items-center gap-1 rounded-md px-3 text-sm font-medium text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                                onClick={() => setValues({ q: '', industry: '', category: '' })}
                            >
                                <X className="size-4" aria-hidden="true" />
                                Clear
                            </Link>
                        )}
                    </div>
                </form>

                <p className="mb-6 text-sm text-neutral-500 dark:text-neutral-400" role="status" aria-live="polite">
                    {projects.total === 1 ? '1 project' : `${projects.total} projects`}
                    {hasFilters ? ' match your filters' : ''}
                </p>

                {projects.data.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {projects.data.map((project) => (
                            <ProjectCard key={project.id} project={project} headingLevel="h2" />
                        ))}
                    </div>
                ) : (
                    <EmptyState>{hasFilters ? 'No projects match these filters.' : 'Projects will be published here soon.'}</EmptyState>
                )}

                {projects.last_page > 1 && (
                    <nav aria-label="Pagination" className="mt-12">
                        <ul className="flex flex-wrap justify-center gap-1">
                            {projects.links.map((link, index) => {
                                const label = link.label.replace('&laquo;', '«').replace('&raquo;', '»');

                                return (
                                    <li key={index}>
                                        {link.url ? (
                                            <Link
                                                href={link.url}
                                                preserveScroll={false}
                                                aria-current={link.active ? 'page' : undefined}
                                                className={`inline-flex min-w-10 justify-center rounded-md px-3 py-2 text-sm font-medium ${link.active ? 'bg-brand text-brand-foreground' : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800'}`}
                                            >
                                                {label}
                                            </Link>
                                        ) : (
                                            <span className="inline-flex min-w-10 justify-center px-3 py-2 text-sm text-neutral-400">{label}</span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>
                )}
            </Section>
        </>
    );
}

PortfolioIndex.layout = siteLayout;

export default PortfolioIndex;
