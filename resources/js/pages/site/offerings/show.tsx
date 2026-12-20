import { ProductCard, ProjectCard } from '@/components/site/cards';
import { Gallery } from '@/components/site/gallery';
import { Prose } from '@/components/site/prose';
import { ResponsiveImage } from '@/components/site/responsive-image';
import { Container, PageHeader, Section, SectionHeading } from '@/components/site/section';
import { Seo } from '@/components/site/seo';
import { siteLayout } from '@/layouts/site-layout';
import { type Image, type ProductCard as Product, type ProjectCard as Project, type Seo as SeoData } from '@/types';
import { Link } from '@inertiajs/react';
import { MessageSquare } from 'lucide-react';

type Props = {
    product: Product & { body_html: string | null; gallery: Image[]; inquiry_url: string };
    projects: Project[];
    related: Product[];
    seo: SeoData;
};

function OfferingShow({ product, projects, related, seo }: Props) {
    return (
        <>
            <Seo seo={seo} />
            <PageHeader
                eyebrow={product.type_label}
                title={product.title}
                intro={product.summary}
                breadcrumbs={[
                    { label: 'Home', href: route('home') },
                    { label: 'Products and Services', href: route('offerings.index') },
                    ...(product.category ? [{ label: product.category.name, href: product.category.url }] : []),
                    { label: product.title },
                ]}
            >
                <Link
                    href={product.inquiry_url}
                    className="bg-brand text-brand-foreground mt-8 inline-flex items-center gap-2 rounded-md px-6 py-3 font-semibold shadow-sm hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                    <MessageSquare className="size-4" aria-hidden="true" />
                    Ask about this {product.type}
                </Link>
            </PageHeader>

            <Container className="py-12 sm:py-16">
                <div className="grid items-start gap-12 lg:grid-cols-[1.3fr_1fr]">
                    <div>
                        {product.body_html ? (
                            <Prose html={product.body_html} />
                        ) : (
                            <p className="text-neutral-600 dark:text-neutral-300">{product.summary}</p>
                        )}
                    </div>
                    {product.image && (
                        <ResponsiveImage image={product.image} priority sizes="(min-width: 1024px) 40vw, 100vw" className="w-full rounded-2xl" />
                    )}
                </div>

                {product.gallery.length > 0 && <Gallery images={product.gallery} title={`${product.title} gallery`} className="mt-16" />}

                <aside
                    aria-labelledby="inquiry-cta"
                    className="mt-16 rounded-2xl border border-neutral-200 bg-neutral-50 p-8 dark:border-neutral-800 dark:bg-neutral-900"
                >
                    <h2 id="inquiry-cta" className="text-xl font-semibold text-neutral-950 dark:text-white">
                        Interested in {product.title}?
                    </h2>
                    <p className="mt-2 text-neutral-600 dark:text-neutral-300">Send us a message and we will get back to you.</p>
                    <Link
                        href={product.inquiry_url}
                        className="bg-brand text-brand-foreground mt-6 inline-flex items-center gap-2 rounded-md px-5 py-2.5 font-semibold hover:opacity-90"
                    >
                        Send an inquiry
                    </Link>
                </aside>
            </Container>

            {projects.length > 0 && (
                <Section muted labelledBy="projects-heading">
                    <SectionHeading id="projects-heading" title="Related projects" />
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {projects.map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </div>
                </Section>
            )}

            {related.length > 0 && (
                <Section labelledBy="related-heading">
                    <SectionHeading
                        id="related-heading"
                        title={product.category ? `More in ${product.category.name}` : 'More products and services'}
                    />
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {related.map((item) => (
                            <ProductCard key={item.id} product={item} />
                        ))}
                    </div>
                </Section>
            )}
        </>
    );
}

OfferingShow.layout = siteLayout;

export default OfferingShow;
