import { Container } from '@/components/site/section';
import { SiteLogo } from '@/components/site/site-header';
import { SocialLinks } from '@/components/site/social-links';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Mail, MapPin, Phone } from 'lucide-react';

export function SiteFooter() {
    const { site } = usePage<SharedData>().props;
    const year = new Date().getFullYear();

    return (
        <footer className="border-t border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
            <Container className="grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
                <div>
                    <SiteLogo site={site} />
                    {site.footer_text && <p className="mt-4 max-w-md text-sm leading-6 text-neutral-600 dark:text-neutral-300">{site.footer_text}</p>}
                    <SocialLinks links={site.social_links} className="mt-6" />
                </div>

                <nav aria-label="Footer">
                    <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">Explore</h2>
                    <ul className="mt-4 grid gap-2 text-sm">
                        {site.navigation.map((link) => (
                            <li key={link.href + link.label}>
                                {link.external ? (
                                    <a
                                        href={link.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-neutral-600 hover:text-neutral-950 hover:underline dark:text-neutral-300 dark:hover:text-white"
                                    >
                                        {link.label}
                                    </a>
                                ) : (
                                    <Link
                                        href={link.href}
                                        className="text-neutral-600 hover:text-neutral-950 hover:underline dark:text-neutral-300 dark:hover:text-white"
                                    >
                                        {link.label}
                                    </Link>
                                )}
                            </li>
                        ))}
                    </ul>
                </nav>

                <div>
                    <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">Contact</h2>
                    <address className="mt-4 grid gap-3 text-sm text-neutral-600 not-italic dark:text-neutral-300">
                        {site.contact.email && (
                            <a href={`mailto:${site.contact.email}`} className="flex items-start gap-2 hover:underline">
                                <Mail className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                {site.contact.email}
                            </a>
                        )}
                        {site.contact.phone && (
                            <a href={`tel:${site.contact.phone.replace(/[^0-9+]/g, '')}`} className="flex items-start gap-2 hover:underline">
                                <Phone className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                {site.contact.phone}
                            </a>
                        )}
                        {site.contact.address && (
                            <span className="flex items-start gap-2">
                                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                <span className="whitespace-pre-line">{site.contact.address}</span>
                            </span>
                        )}
                    </address>
                </div>
            </Container>

            <div className="border-t border-neutral-200 dark:border-neutral-800">
                <Container className="flex flex-col gap-3 py-6 text-sm text-neutral-500 sm:flex-row sm:items-center sm:justify-between dark:text-neutral-400">
                    <p>
                        © {year} {site.company_name}
                    </p>
                    {site.footer_links.length > 0 && (
                        <ul className="flex flex-wrap gap-x-5 gap-y-2">
                            {site.footer_links.map((link) => (
                                <li key={link.href + link.label}>
                                    {link.external ? (
                                        <a
                                            href={link.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="hover:text-neutral-950 hover:underline dark:hover:text-white"
                                        >
                                            {link.label}
                                        </a>
                                    ) : (
                                        <Link href={link.href} className="hover:text-neutral-950 hover:underline dark:hover:text-white">
                                            {link.label}
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </Container>
            </div>
        </footer>
    );
}
