import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';
import { Moon, Sun } from 'lucide-react';

/**
 * Switches the public site between light and dark. The icons are swapped with
 * the `dark:` variant rather than React state, so the right one shows on the
 * first paint even before the saved preference has been read.
 */
export function ThemeToggle({ className }: { className?: string }) {
    const { updateAppearance } = useAppearance();

    const toggle = () => updateAppearance(document.documentElement.classList.contains('dark') ? 'light' : 'dark');

    return (
        <button
            type="button"
            onClick={toggle}
            className={cn(
                'grid size-10 place-items-center rounded-md text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none dark:text-neutral-200 dark:hover:bg-neutral-800 dark:hover:text-white',
                className,
            )}
        >
            <Moon className="size-5 dark:hidden" aria-hidden="true" />
            <Sun className="hidden size-5 dark:block" aria-hidden="true" />
            <span className="sr-only dark:hidden">Switch to dark mode</span>
            <span className="sr-only hidden dark:inline">Switch to light mode</span>
        </button>
    );
}
