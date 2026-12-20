import { Prose } from '@/components/site/prose';
import { Container, PageHeader } from '@/components/site/section';
import { Seo } from '@/components/site/seo';
import { siteLayout } from '@/layouts/site-layout';
import { type Seo as SeoData } from '@/types';

type LegalPageProps = {
    page: { title: string; summary: string | null; body_html: string | null; updated_at: string | null };
    seo: SeoData;
};

function LegalPage({ page, seo }: LegalPageProps) {
    return (
        <>
            <Seo seo={seo} />
            <PageHeader title={page.title} intro={page.summary} breadcrumbs={[{ label: 'Home', href: route('home') }, { label: page.title }]} />
            <Container className="py-12 sm:py-16">
                <article className="max-w-3xl">
                    <Prose html={page.body_html} />
                    {page.updated_at && (
                        <p className="mt-12 text-sm text-neutral-500 dark:text-neutral-400">
                            Last updated{' '}
                            <time dateTime={page.updated_at}>{new Date(page.updated_at).toLocaleDateString(undefined, { dateStyle: 'long' })}</time>
                        </p>
                    )}
                </article>
            </Container>
        </>
    );
}

LegalPage.layout = siteLayout;

export default LegalPage;
