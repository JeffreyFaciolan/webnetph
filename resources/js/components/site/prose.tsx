import { cn } from '@/lib/utils';

/**
 * Renders Markdown that the server converted to HTML with raw HTML stripped
 * and unsafe links removed (App\Support\Markdown), so it is safe to inject.
 */
export function Prose({ html, className }: { html: string | null | undefined; className?: string }) {
    if (!html) {
        return null;
    }

    return <div className={cn('prose-content', className)} dangerouslySetInnerHTML={{ __html: html }} />;
}
