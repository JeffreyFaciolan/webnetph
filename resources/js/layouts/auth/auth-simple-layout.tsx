import { BrandLogo } from '@/components/brand-logo';
import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="bg-background flex min-h-svh flex-col items-center px-4 py-6 sm:px-6 sm:py-10">
            <header className="flex w-full max-w-6xl flex-wrap items-center justify-between gap-4">
                <Link
                    href={route('home')}
                    className="focus-visible:ring-ring max-w-full min-w-0 rounded-md focus-visible:ring-2 focus-visible:outline-none"
                >
                    <BrandLogo showName markClassName="size-9" nameClassName="text-sm sm:text-base" />
                </Link>
                <Link
                    href={route('home')}
                    className="text-muted-foreground hover:text-foreground focus-visible:ring-ring flex shrink-0 items-center gap-2 rounded-md text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                    <ArrowLeft className="size-4" />
                    Back to home
                </Link>
            </header>
            <main className="flex w-full flex-1 items-center justify-center py-10 sm:py-12">
                <div className="bg-card text-card-foreground border-border w-full max-w-md overflow-hidden rounded-lg border shadow-[0_12px_40px_-16px_rgb(0_0_0/0.18)]">
                    <div className="border-border space-y-2 border-b px-6 py-6 sm:px-8">
                        <h1 className="text-2xl leading-tight font-semibold">{title}</h1>
                        <p className="text-muted-foreground text-sm leading-6">{description}</p>
                    </div>
                    <div className="px-6 py-6 sm:px-8 [&_button[type=submit]]:mt-0 [&_button[type=submit]]:h-11 [&_form>div:first-child]:gap-5 [&_input:not([type=checkbox])]:h-11">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
}
