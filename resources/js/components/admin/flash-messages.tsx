import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';

/**
 * Success/error messages flashed by admin controllers. Announced politely to
 * screen readers; success messages fade after a few seconds.
 */
export function FlashMessages() {
    const { flash } = usePage<SharedData>().props;
    const [visible, setVisible] = useState({ success: flash?.success, error: flash?.error });

    useEffect(() => {
        setVisible({ success: flash?.success, error: flash?.error });

        if (flash?.success) {
            const timer = window.setTimeout(() => setVisible((current) => ({ ...current, success: null })), 5000);

            return () => window.clearTimeout(timer);
        }
    }, [flash?.success, flash?.error]);

    return (
        <div aria-live="polite" role="status" className="pointer-events-none fixed top-4 right-4 z-50 grid w-[min(24rem,calc(100vw-2rem))] gap-2">
            {visible.success && (
                <div className="pointer-events-auto flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800 shadow-lg dark:border-green-900 dark:bg-green-950 dark:text-green-200">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <p className="flex-1">{visible.success}</p>
                    <button
                        type="button"
                        onClick={() => setVisible((v) => ({ ...v, success: null }))}
                        className="rounded p-0.5 hover:bg-green-100 dark:hover:bg-green-900"
                    >
                        <X className="size-4" aria-hidden="true" />
                        <span className="sr-only">Dismiss</span>
                    </button>
                </div>
            )}
            {visible.error && (
                <div className="pointer-events-auto flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 shadow-lg dark:border-red-900 dark:bg-red-950 dark:text-red-200">
                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <p className="flex-1">{visible.error}</p>
                    <button
                        type="button"
                        onClick={() => setVisible((v) => ({ ...v, error: null }))}
                        className="rounded p-0.5 hover:bg-red-100 dark:hover:bg-red-900"
                    >
                        <X className="size-4" aria-hidden="true" />
                        <span className="sr-only">Dismiss</span>
                    </button>
                </div>
            )}
        </div>
    );
}
