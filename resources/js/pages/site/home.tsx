import { PartnerLogo, ProductCard, ProjectCard } from '@/components/site/cards';
import { Prose } from '@/components/site/prose';
import { ResponsiveImage } from '@/components/site/responsive-image';
import { Container, Section, SectionHeading } from '@/components/site/section';
import { Seo } from '@/components/site/seo';
import { siteLayout } from '@/layouts/site-layout';
import {
    type Image,
    type PartnerItem,
    type ProductCard as Product,
    type ProjectCard as Project,
    type Seo as SeoData,
    type SharedData,
} from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

type Sections = {
    hero?: { heading?: string | null; subheading?: string | null; image?: Image | null; cta_label?: string | null; cta_url_href?: string | null };
    intro?: { heading?: string | null; body_html?: string | null };
    featured_offerings?: { heading?: string | null; intro?: string | null };
    featured_projects?: { heading?: string | null; intro?: string | null };
    partners?: { heading?: string | null; intro?: string | null };
    contact_cta?: { heading?: string | null; body?: string | null; button_label?: string | null };
};

type HomeProps = {
    sections: Sections;
    show: Record<'intro' | 'featured_offerings' | 'featured_projects' | 'partners' | 'contact_cta', boolean>;
    offerings: Product[];
    projects: Project[];
    partners: PartnerItem[];
    seo: SeoData;
};

function Home({ sections, show, offerings, projects, partners, seo }: HomeProps) {
    const { site } = usePage<SharedData>().props;
    const hero = sections.hero ?? {};
    const ctaHref = hero.cta_url_href || route('contact');

    return (
        <>
            <Seo seo={seo} />

            <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden bg-neutral-950 text-white">
                {hero.image && (
                    <>
                        <ResponsiveImage image={hero.image} priority alt="" className="absolute inset-0 -z-20 h-full w-full" />
                        <div
                            className="absolute inset-0 -z-10 bg-gradient-to-r from-neutral-950/90 via-neutral-950/70 to-neutral-950/30"
                            aria-hidden="true"
                        />
                    </>
                )}
                <Container className="py-24 sm:py-32 lg:py-40">
                    <div className="max-w-3xl">
                        <h1 id="hero-heading" className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
                            {hero.heading || site.company_name}
                        </h1>
                        {(hero.subheading || site.tagline) && (
                            <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-200 sm:text-xl">{hero.subheading || site.tagline}</p>
                        )}
                        <div className="mt-10 flex flex-wrap gap-3">
                            <Link
                                href={ctaHref}
                                className="bg-brand text-brand-foreground inline-flex items-center gap-2 rounded-md px-6 py-3 font-semibold shadow-sm hover:opacity-90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 focus-visible:outline-none"
                            >
                                {hero.cta_label || 'Contact us'}
                                <ArrowRight className="size-4" aria-hidden="true" />
                            </Link>
                            <Link
                                href={route('portfolio.index')}
                                className="inline-flex items-center rounded-md border border-white/30 px-6 py-3 font-semibold text-white hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                            >
                                View our work
                            </Link>
                        </div>
                    </div>
                </Container>
            </section>

            {show.intro && (sections.intro?.heading || sections.intro?.body_html) && (
                <Section labelledBy="intro-heading">
                    <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
                        {sections.intro?.heading && (
                            <h2 id="intro-heading" className="text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                                {sections.intro.heading}
                            </h2>
                        )}
                        <Prose html={sections.intro?.body_html} className="text-lg leading-8" />
                    </div>
                </Section>
            )}

            {show.featured_offerings && offerings.length > 0 && (
                <Section labelledBy="offerings-heading" muted>
                    <SectionHeading
                        id="offerings-heading"
                        title={sections.featured_offerings?.heading || 'Products and services'}
                        intro={sections.featured_offerings?.intro}
                        action={{ label: 'All products and services', href: route('offerings.index') }}
                    />
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {offerings.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </Section>
            )}

            {show.featured_projects && projects.length > 0 && (
                <Section labelledBy="projects-heading">
                    <SectionHeading
                        id="projects-heading"
                        title={sections.featured_projects?.heading || 'Selected projects'}
                        intro={sections.featured_projects?.intro}
                        action={{ label: 'View portfolio', href: route('portfolio.index') }}
                    />
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {projects.map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </div>
                </Section>
            )}

            {show.partners && partners.length > 0 && (
                <Section labelledBy="partners-heading" muted>
                    <SectionHeading
                        id="partners-heading"
                        title={sections.partners?.heading || 'Partners'}
                        intro={sections.partners?.intro}
                        action={{ label: 'All partners', href: route('partners') }}
                    />
                    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                        {partners.map((partner) => (
                            <PartnerLogo key={partner.id} partner={partner} />
                        ))}
                    </ul>
                </Section>
            )}

            {show.contact_cta && (
                <section aria-labelledby="cta-heading" className="bg-brand text-brand-foreground">
                    <Container className="flex flex-col items-start justify-between gap-6 py-16 md:flex-row md:items-center">
                        <div className="max-w-2xl">
                            <h2 id="cta-heading" className="text-3xl font-semibold tracking-tight">
                                {sections.contact_cta?.heading || 'Let’s talk'}
                            </h2>
                            {sections.contact_cta?.body && <p className="mt-3 text-lg opacity-90">{sections.contact_cta.body}</p>}
                        </div>
                        <Link
                            href={route('contact')}
                            className="text-brand inline-flex shrink-0 items-center gap-2 rounded-md bg-white px-6 py-3 font-semibold shadow-sm hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            {sections.contact_cta?.button_label || 'Contact us'}
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                    </Container>
                </section>
            )}
        </>
    );
}

Home.layout = siteLayout;

export default Home;
