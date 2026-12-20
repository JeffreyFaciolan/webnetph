import { type Seo as SeoData } from '@/types';
import { Head } from '@inertiajs/react';

/**
 * Inertia's <Head> serialises attributes and text into HTML without escaping,
 * so every editor-supplied value is escaped here first.
 */
function escapeHtml(value: string) {
    return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function jsonLd(schema: Record<string, unknown>) {
    return JSON.stringify(schema).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

/**
 * Keeps the tags rendered by app.blade.php in sync during client-side
 * navigation (head-key values match the blade inertia="" attributes).
 */
export function Seo({ seo }: { seo: SeoData }) {
    const title = escapeHtml(seo.title);
    const description = seo.description ? escapeHtml(seo.description) : null;
    const canonical = escapeHtml(seo.canonical);
    const image = seo.image ? escapeHtml(seo.image) : null;

    return (
        <Head>
            <title>{title}</title>
            {description && <meta head-key="description" name="description" content={description} />}
            <link head-key="canonical" rel="canonical" href={canonical} />
            {seo.noindex && <meta head-key="robots" name="robots" content="noindex, nofollow" />}
            <meta head-key="og:site_name" property="og:site_name" content={escapeHtml(seo.site_name)} />
            <meta head-key="og:type" property="og:type" content={escapeHtml(seo.type)} />
            <meta head-key="og:title" property="og:title" content={title} />
            {description && <meta head-key="og:description" property="og:description" content={description} />}
            <meta head-key="og:url" property="og:url" content={canonical} />
            {image && <meta head-key="og:image" property="og:image" content={image} />}
            {image && seo.image_alt && <meta head-key="og:image:alt" property="og:image:alt" content={escapeHtml(seo.image_alt)} />}
            <meta head-key="twitter:card" name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
            {seo.json_ld.map((schema, index) => (
                <script key={index} head-key={`json-ld-${index}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
            ))}
        </Head>
    );
}
