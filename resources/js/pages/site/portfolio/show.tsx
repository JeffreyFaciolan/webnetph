import { ProjectCard } from '@/components/site/cards';
import { Gallery } from '@/components/site/gallery';
import { Prose } from '@/components/site/prose';
import { ResponsiveImage } from '@/components/site/responsive-image';
import { Container, PageHeader, Section, SectionHeading } from '@/components/site/section';
import { Seo } from '@/components/site/seo';
import { siteLayout } from '@/layouts/site-layout';
import { type Image, type ProjectCard as Project, type Seo as SeoData } from '@/types';
import { Link } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';

type Props = {
    project: Project & {
        project_url: string | null;
        challenge_html: string | null;
        solution_html: string | null;
        outcome_html: string | null;
        gallery: Image[];
        products: { title: string; url: string }[];
    };
    related: Project[];
    seo: SeoData;
};

function ProjectShow({ project, related, seo }: Props) {
    const facts = [
        { label: 'Client', value: project.client_name },
        { label: 'Industry', value: project.industry },
        { label: 'Completed', value: project.completed_on },
    ].filter((fact) => fact.value);

    const story = [
        { id: 'challenge', title: 'Challenge', html: project.challenge_html },
        { id: 'solution', title: 'Solution', html: project.solution_html },
        { id: 'outcome', title: 'Outcome', html: project.outcome_html },
    ].filter((part) => part.html);

    return (
        <>
            <Seo seo={seo} />
            <PageHeader
                title={project.title}
                intro={project.summary}
                breadcrumbs={[
                    { label: 'Home', href: route('home') },
                    { label: 'Portfolio', href: route('portfolio.index') },
                    { label: project.title },
                ]}
            >
                {facts.length > 0 && (
                    <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
                        {facts.map((fact) => (
                            <div key={fact.label}>
                                <dt className="text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">{fact.label}</dt>
                                <dd className="mt-1 font-medium text-neutral-900 dark:text-white">{fact.value}</dd>
                            </div>
                        ))}
                    </dl>
                )}
            </PageHeader>

            {project.image && (
                <Container className="pt-12">
                    <ResponsiveImage
                        image={project.image}
                        priority
                        sizes="(min-width: 1280px) 1216px, 100vw"
                        className="aspect-[16/9] w-full rounded-2xl"
                    />
                </Container>
            )}

            <Container className="py-12 sm:py-16">
                <div className="grid gap-12 lg:grid-cols-[1fr_18rem]">
                    <div className="grid gap-12">
                        {story.map((part) => (
                            <section key={part.id} aria-labelledby={`${part.id}-heading`}>
                                <h2 id={`${part.id}-heading`} className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                                    {part.title}
                                </h2>
                                <Prose html={part.html} className="mt-4" />
                            </section>
                        ))}
                    </div>

                    <aside className="grid content-start gap-6">
                        {project.products.length > 0 && (
                            <div className="rounded-xl border border-neutral-200 p-6 dark:border-neutral-800">
                                <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">Services used</h2>
                                <ul className="mt-3 grid gap-2 text-sm">
                                    {project.products.map((product) => (
                                        <li key={product.url}>
                                            <Link href={product.url} className="text-brand font-medium hover:underline">
                                                {product.title}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {project.project_url && (
                            <a
                                href={project.project_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-brand inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                            >
                                Visit project
                                <ExternalLink className="size-4" aria-hidden="true" />
                                <span className="sr-only"> (opens in a new tab)</span>
                            </a>
                        )}
                        <Link
                            href={route('contact')}
                            className="bg-brand text-brand-foreground rounded-md px-5 py-3 text-center font-semibold hover:opacity-90"
                        >
                            Start a similar project
                        </Link>
                    </aside>
                </div>

                {project.gallery.length > 0 && <Gallery images={project.gallery} title={`${project.title} gallery`} className="mt-16" />}
            </Container>

            {related.length > 0 && (
                <Section muted labelledBy="related-heading">
                    <SectionHeading id="related-heading" title="More projects" action={{ label: 'View portfolio', href: route('portfolio.index') }} />
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {related.map((item) => (
                            <ProjectCard key={item.id} project={item} />
                        ))}
                    </div>
                </Section>
            )}
        </>
    );
}

ProjectShow.layout = siteLayout;

export default ProjectShow;
