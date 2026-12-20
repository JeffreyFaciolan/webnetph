import { ResponsiveImage } from '@/components/site/responsive-image';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { type Image } from '@/types';
import { useState } from 'react';

/**
 * Thumbnail grid; each thumbnail is a button that opens the full image in an
 * accessible dialog (focus trap, Escape to close).
 */
export function Gallery({ images, title, className }: { images: Image[]; title: string; className?: string }) {
    const [active, setActive] = useState<Image | null>(null);

    return (
        <section aria-label={title} className={className}>
            <h2 className="mb-6 text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">Gallery</h2>
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {images.map((image) => (
                    <li key={image.id}>
                        <button
                            type="button"
                            onClick={() => setActive(image)}
                            className="block w-full overflow-hidden rounded-lg focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            <ResponsiveImage
                                image={image}
                                sizes="(min-width: 768px) 33vw, 50vw"
                                className="aspect-[4/3] w-full transition-transform hover:scale-105"
                            />
                            <span className="sr-only">Enlarge image{image.alt ? `: ${image.alt}` : ''}</span>
                        </button>
                    </li>
                ))}
            </ul>

            <Dialog open={active !== null} onOpenChange={(open) => !open && setActive(null)}>
                <DialogContent className={cn('max-w-5xl p-2 sm:p-4')}>
                    <DialogTitle className="sr-only">{active?.alt || title}</DialogTitle>
                    <DialogDescription className="sr-only">Enlarged image. Press Escape to close.</DialogDescription>
                    {active && <ResponsiveImage image={active} priority sizes="90vw" className="max-h-[80vh] w-full object-contain" />}
                </DialogContent>
            </Dialog>
        </section>
    );
}
