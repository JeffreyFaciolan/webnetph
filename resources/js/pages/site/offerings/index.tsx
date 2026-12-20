import { ProductCard } from '@/components/site/cards';
import { EmptyState, PageHeader, Section } from '@/components/site/section';
import { Seo } from '@/components/site/seo';
import { siteLayout } from '@/layouts/site-layout';
import { type CategoryCard, type ProductCard as Product, type Seo as SeoData } from '@/types';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

type Props = {
    categories: (CategoryCard & { products: Product[] })[];
    seo: SeoData;
};

function OfferingsIndex({ categories, seo }: Props) {
    return (
        <>
            <Seo seo={seo} />
            <PageHeader title="Products and Services" breadcrumbs={[{ label: 'Home', href: route('home') }, { label: 'Products and Services' }]}>
                {categories.length > 1 && (
                    <nav aria-label="Categories" className="mt-8">
                        <ul className="flex flex-wrap gap-2">
                            {categories.map((category) => (
                                <li key={category.id}>
                                    <a
                                        href={`#category-${category.slug}`}
                                        className="inline-flex rounded-full border border-neutral-300 px-4 py-1.5 text-sm font-medium text-neutral-700 hover:border-neutral-500 dark:border-neutral-700 dark:text-neutral-300"
                                    >
                                        {category.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
            </PageHeader>

            {categories.length === 0 && (
                <Section>
                    <EmptyState>Products and services will be published here soon.</EmptyState>
                </Section>
            )}

            {categories.map((category, index) => (
                <Section key={category.id} labelledBy={`category-${category.slug}`} muted={index % 2 === 1}>
                    <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div className="max-w-2xl">
                            <h2
                                id={`category-${category.slug}`}
                                className="scroll-mt-24 text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white"
                            >
                                {category.name}
                            </h2>
                            {category.summary && <p className="mt-3 text-lg leading-8 text-neutral-600 dark:text-neutral-300">{category.summary}</p>}
                        </div>
                        <Link
                            href={category.url}
                            className="text-brand inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold hover:underline"
                        >
                            View {category.name}
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                    </div>
                    {category.products.length > 0 ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {category.products.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    ) : (
                        <EmptyState>Details for this category are coming soon.</EmptyState>
                    )}
                </Section>
            ))}
        </>
    );
}

OfferingsIndex.layout = siteLayout;

export default OfferingsIndex;
