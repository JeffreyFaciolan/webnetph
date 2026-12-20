import { ProductCard } from '@/components/site/cards';
import { Prose } from '@/components/site/prose';
import { ResponsiveImage } from '@/components/site/responsive-image';
import { EmptyState, PageHeader, Section } from '@/components/site/section';
import { Seo } from '@/components/site/seo';
import { siteLayout } from '@/layouts/site-layout';
import { type CategoryCard, type ProductCard as Product, type Seo as SeoData } from '@/types';

type Props = {
    category: CategoryCard & { description_html: string | null };
    products: Product[];
    seo: SeoData;
};

function OfferingCategory({ category, products, seo }: Props) {
    return (
        <>
            <Seo seo={seo} />
            <PageHeader
                title={category.name}
                intro={category.summary}
                breadcrumbs={[
                    { label: 'Home', href: route('home') },
                    { label: 'Products and Services', href: route('offerings.index') },
                    { label: category.name },
                ]}
            />

            {(category.description_html || category.image) && (
                <Section>
                    <div className="grid items-start gap-10 lg:grid-cols-2">
                        <Prose html={category.description_html} />
                        {category.image && (
                            <ResponsiveImage image={category.image} priority sizes="(min-width: 1024px) 50vw, 100vw" className="w-full rounded-2xl" />
                        )}
                    </div>
                </Section>
            )}

            <Section muted labelledBy="items-heading">
                <h2 id="items-heading" className="sr-only">
                    {category.name}: products and services
                </h2>
                {products.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                ) : (
                    <EmptyState>Details for this category are coming soon.</EmptyState>
                )}
            </Section>
        </>
    );
}

OfferingCategory.layout = siteLayout;

export default OfferingCategory;
