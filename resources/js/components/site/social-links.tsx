import { cn } from '@/lib/utils';
import { Facebook, Github, Globe, Instagram, Linkedin, Music2, Twitter, Youtube, type LucideIcon } from 'lucide-react';

const icons: Record<string, { icon: LucideIcon; label: string }> = {
    facebook: { icon: Facebook, label: 'Facebook' },
    instagram: { icon: Instagram, label: 'Instagram' },
    linkedin: { icon: Linkedin, label: 'LinkedIn' },
    x: { icon: Twitter, label: 'X' },
    youtube: { icon: Youtube, label: 'YouTube' },
    tiktok: { icon: Music2, label: 'TikTok' },
    github: { icon: Github, label: 'GitHub' },
    other: { icon: Globe, label: 'Website' },
};

export function SocialLinks({ links, className }: { links: { platform: string; url: string }[]; className?: string }) {
    if (links.length === 0) {
        return null;
    }

    return (
        <ul className={cn('flex flex-wrap gap-2', className)}>
            {links.map((link) => {
                const { icon: Icon, label } = icons[link.platform] ?? icons.other;

                return (
                    <li key={`${link.platform}-${link.url}`}>
                        <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="grid size-10 place-items-center rounded-full border border-neutral-200 text-neutral-600 transition-colors hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:text-white"
                        >
                            <Icon className="size-4" aria-hidden="true" />
                            <span className="sr-only">{label} (opens in a new tab)</span>
                        </a>
                    </li>
                );
            })}
        </ul>
    );
}
