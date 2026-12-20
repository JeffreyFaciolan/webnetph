import { ImagePlaceholder, ResponsiveImage } from '@/components/site/responsive-image';
import {
    type CategoryCard as Category,
    type PartnerItem,
    type ProductCard as Product,
    type ProjectCard as Project,
    type TeamMemberItem,
} from '@/types';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';

const cardSizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw';

/**
 * The whole card is one link (the title), stretched with an ::after overlay,
 * so screen readers hear a single clear link per card.
 */
export function ProductCard({ product }: { product: Product }) {
    return (
        <article className="group relative flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-shadow hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-950">
            {product.image ? (
                <ResponsiveImage image={product.image} sizes={cardSizes} className="aspect-[16/10] w-full" alt="" />
            ) : (
                <ImagePlaceholder className="aspect-[16/10] w-full" />
            )}
            <div className="flex flex-1 flex-col p-6">
                <p className="text-brand text-xs font-semibold tracking-wide uppercase">
                    {product.type_label}
                    {product.category && <span className="text-neutral-500 dark:text-neutral-400"> · {product.category.name}</span>}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-neutral-950 dark:text-white">
                    <Link href={product.url} className="after:absolute after:inset-0 focus-visible:outline-none">
                        {product.title}
                    </Link>
                </h3>
                {product.summary && <p className="mt-2 line-clamp-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{product.summary}</p>}
            </div>
            <span className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-transparent group-has-[a:focus-visible]:ring-[var(--brand)]" />
        </article>
    );
}

export function CategoryCard({ category }: { category: Category }) {
    return (
        <article className="group relative overflow-hidden rounded-xl border border-neutral-200 bg-white p-6 transition-shadow hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-950">
            <h3 className="text-lg font-semibold text-neutral-950 dark:text-white">
                <Link href={category.url} className="after:absolute after:inset-0 focus-visible:outline-none">
                    {category.name}
                </Link>
            </h3>
            {category.summary && <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{category.summary}</p>}
            <ArrowUpRight className="text-brand absolute top-6 right-6 size-5" aria-hidden="true" />
            <span className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-transparent group-has-[a:focus-visible]:ring-[var(--brand)]" />
        </article>
    );
}

export function ProjectCard({ project, headingLevel = 'h3' }: { project: Project; headingLevel?: 'h2' | 'h3' }) {
    const Heading = headingLevel;

    return (
        <article className="group relative flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-shadow hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-950">
            {project.image ? (
                <ResponsiveImage image={project.image} sizes={cardSizes} className="aspect-[4/3] w-full" alt="" />
            ) : (
                <ImagePlaceholder className="aspect-[4/3] w-full" />
            )}
            <div className="flex flex-1 flex-col p-6">
                {(project.industry || project.client_name) && (
                    <p className="text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
                        {[project.client_name, project.industry].filter(Boolean).join(' · ')}
                    </p>
                )}
                <Heading className="mt-2 text-lg font-semibold text-neutral-950 dark:text-white">
                    <Link href={project.url} className="after:absolute after:inset-0 focus-visible:outline-none">
                        {project.title}
                    </Link>
                </Heading>
                {project.summary && <p className="mt-2 line-clamp-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{project.summary}</p>}
            </div>
            <span className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-transparent group-has-[a:focus-visible]:ring-[var(--brand)]" />
        </article>
    );
}

export function PartnerLogo({ partner }: { partner: PartnerItem }) {
    const content = partner.logo ? (
        <ResponsiveImage image={partner.logo} sizes="200px" className="max-h-14 w-auto object-contain" alt={partner.logo.alt || partner.name} />
    ) : (
        <span className="text-center text-sm font-semibold text-neutral-700 dark:text-neutral-200">{partner.name}</span>
    );

    return (
        <li className="flex h-24 items-center justify-center rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
            {partner.website_url ? (
                <a href={partner.website_url} target="_blank" rel="noopener noreferrer" className="flex h-full w-full items-center justify-center">
                    {content}
                    <span className="sr-only"> (opens in a new tab)</span>
                </a>
            ) : (
                content
            )}
        </li>
    );
}

export function PartnerCard({ partner }: { partner: PartnerItem }) {
    return (
        <article className="flex flex-col gap-5 rounded-xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-start dark:border-neutral-800 dark:bg-neutral-950">
            <div className="flex h-20 w-full shrink-0 items-center justify-center rounded-lg bg-neutral-50 p-3 sm:w-40 dark:bg-neutral-900">
                {partner.logo ? (
                    <ResponsiveImage
                        image={partner.logo}
                        sizes="160px"
                        className="max-h-14 w-auto object-contain"
                        alt={partner.logo.alt || `${partner.name} logo`}
                    />
                ) : (
                    <span className="text-sm font-semibold text-neutral-500">{partner.name}</span>
                )}
            </div>
            <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">{partner.name}</h2>
                {partner.partner_type && <p className="text-brand mt-1 text-sm font-medium">{partner.partner_type}</p>}
                {partner.description && <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{partner.description}</p>}
                {partner.website_url && (
                    <a
                        href={partner.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand mt-4 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                    >
                        Visit website
                        <ExternalLink className="size-4" aria-hidden="true" />
                        <span className="sr-only"> for {partner.name} (opens in a new tab)</span>
                    </a>
                )}
            </div>
        </article>
    );
}

export function TeamMemberCard({ member }: { member: TeamMemberItem }) {
    return (
        <li className="flex flex-col items-center rounded-xl border border-neutral-200 bg-white p-6 text-center dark:border-neutral-800 dark:bg-neutral-950">
            {member.photo ? (
                <ResponsiveImage image={member.photo} sizes="128px" className="size-28 rounded-full" alt={member.photo.alt || member.name} />
            ) : (
                <ImagePlaceholder className="size-28 rounded-full" />
            )}
            <h3 className="mt-4 font-semibold text-neutral-950 dark:text-white">{member.name}</h3>
            {member.position && <p className="text-brand text-sm font-medium">{member.position}</p>}
            {member.bio && <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{member.bio}</p>}
            {member.profile_url && (
                <a
                    href={member.profile_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand mt-3 text-sm font-semibold hover:underline"
                >
                    Profile<span className="sr-only"> of {member.name} (opens in a new tab)</span>
                </a>
            )}
        </li>
    );
}
