import { cn } from '@/lib/utils';
import { type Image } from '@/types';

type ResponsiveImageProps = {
    image: Image;
    sizes?: string;
    className?: string;
    /** Above-the-fold images load eagerly with high priority. */
    priority?: boolean;
    alt?: string;
};

/**
 * Renders a media-library image with srcset, intrinsic dimensions (no layout
 * shift) and lazy loading by default.
 */
export function ResponsiveImage({ image, sizes = '100vw', className, priority = false, alt }: ResponsiveImageProps) {
    return (
        <img
            src={image.url}
            srcSet={image.srcset ?? undefined}
            sizes={image.srcset ? sizes : undefined}
            width={image.width ?? undefined}
            height={image.height ?? undefined}
            alt={alt ?? image.alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            fetchPriority={priority ? 'high' : undefined}
            className={cn('object-cover', className)}
        />
    );
}

/**
 * Neutral block shown where content has no image yet.
 */
export function ImagePlaceholder({ label, className }: { label?: string; className?: string }) {
    return (
        <div
            className={cn(
                'grid place-items-center bg-gradient-to-br from-neutral-100 to-neutral-200 text-xs font-medium text-neutral-500 dark:from-neutral-900 dark:to-neutral-800 dark:text-neutral-400',
                className,
            )}
            aria-hidden="true"
        >
            {label}
        </div>
    );
}
