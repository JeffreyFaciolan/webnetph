import { PartnerCard } from '@/components/site/cards';
import { EmptyState, PageHeader, Section } from '@/components/site/section';
import { Seo } from '@/components/site/seo';
import { siteLayout } from '@/layouts/site-layout';
import { type PartnerItem, type Seo as SeoData } from '@/types';

function Partners({ partners, seo }: { partners: PartnerItem[]; seo: SeoData }) {
    return (
        <>
            <Seo seo={seo} />
            <PageHeader title="Partners" breadcrumbs={[{ label: 'Home', href: route('home') }, { label: 'Partners' }]} />
            <Section>
                {partners.length > 0 ? (
                    <div className="grid gap-6 lg:grid-cols-2">
                        {partners.map((partner) => (
                            <PartnerCard key={partner.id} partner={partner} />
                        ))}
                    </div>
                ) : (
                    <EmptyState>Partner information will be published here soon.</EmptyState>
                )}
            </Section>
        </>
    );
}

Partners.layout = siteLayout;

export default Partners;
