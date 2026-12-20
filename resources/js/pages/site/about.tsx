import { TeamMemberCard } from '@/components/site/cards';
import { Prose } from '@/components/site/prose';
import { ResponsiveImage } from '@/components/site/responsive-image';
import { PageHeader, Section, SectionHeading } from '@/components/site/section';
import { Seo } from '@/components/site/seo';
import { siteLayout } from '@/layouts/site-layout';
import { type Image, type Seo as SeoData, type TeamMemberItem } from '@/types';

type Toggle = { enabled?: boolean; heading?: string | null };

type AboutProps = {
    page: { title: string };
    sections: {
        hero?: { heading?: string | null; subheading?: string | null; image?: Image | null };
        story?: Toggle & { body_html?: string | null; image?: Image | null };
        mission?: Toggle & { body?: string | null };
        vision?: Toggle & { body?: string | null };
        values?: Toggle & { intro?: string | null; items?: { title?: string | null; description?: string | null }[] };
        team?: Toggle & { intro?: string | null };
    };
    team: TeamMemberItem[];
    seo: SeoData;
};

function About({ page, sections, team, seo }: AboutProps) {
    const { hero, story, mission, vision, values } = sections;
    const showMissionVision = (mission?.enabled && mission.body) || (vision?.enabled && vision.body);

    return (
        <>
            <Seo seo={seo} />
            <PageHeader title={hero?.heading || page.title} intro={hero?.subheading} />

            {hero?.image && (
                <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
                    <ResponsiveImage
                        image={hero.image}
                        priority
                        sizes="(min-width: 1280px) 1216px, 100vw"
                        className="aspect-[21/9] w-full rounded-2xl"
                    />
                </div>
            )}

            {story?.enabled && story.body_html && (
                <Section labelledBy="story-heading">
                    <div className="grid items-start gap-10 lg:grid-cols-2">
                        <div>
                            <h2 id="story-heading" className="text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                                {story.heading || 'Our story'}
                            </h2>
                            <Prose html={story.body_html} className="mt-6" />
                        </div>
                        {story.image && (
                            <ResponsiveImage image={story.image} sizes="(min-width: 1024px) 50vw, 100vw" className="w-full rounded-2xl" />
                        )}
                    </div>
                </Section>
            )}

            {showMissionVision && (
                <Section muted>
                    <div className="grid gap-6 md:grid-cols-2">
                        {mission?.enabled && mission.body && (
                            <section aria-labelledby="mission-heading" className="rounded-2xl bg-white p-8 dark:bg-neutral-950">
                                <h2 id="mission-heading" className="text-brand text-sm font-semibold tracking-wide uppercase">
                                    {mission.heading || 'Mission'}
                                </h2>
                                <p className="mt-4 text-xl leading-8 text-neutral-900 dark:text-white">{mission.body}</p>
                            </section>
                        )}
                        {vision?.enabled && vision.body && (
                            <section aria-labelledby="vision-heading" className="rounded-2xl bg-white p-8 dark:bg-neutral-950">
                                <h2 id="vision-heading" className="text-brand text-sm font-semibold tracking-wide uppercase">
                                    {vision.heading || 'Vision'}
                                </h2>
                                <p className="mt-4 text-xl leading-8 text-neutral-900 dark:text-white">{vision.body}</p>
                            </section>
                        )}
                    </div>
                </Section>
            )}

            {values?.enabled && (values.items?.length ?? 0) > 0 && (
                <Section labelledBy="values-heading">
                    <SectionHeading id="values-heading" title={values.heading || 'Our values'} intro={values.intro} />
                    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {values.items!.map((value, index) => (
                            <li key={index} className="rounded-xl border border-neutral-200 p-6 dark:border-neutral-800">
                                <h3 className="font-semibold text-neutral-950 dark:text-white">{value.title}</h3>
                                {value.description && (
                                    <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{value.description}</p>
                                )}
                            </li>
                        ))}
                    </ul>
                </Section>
            )}

            {sections.team?.enabled && team.length > 0 && (
                <Section labelledBy="team-heading" muted>
                    <SectionHeading id="team-heading" title={sections.team.heading || 'Our team'} intro={sections.team.intro} />
                    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {team.map((member) => (
                            <TeamMemberCard key={member.id} member={member} />
                        ))}
                    </ul>
                </Section>
            )}
        </>
    );
}

About.layout = siteLayout;

export default About;
