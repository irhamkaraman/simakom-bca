import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
            <div className="w-full max-w-sm">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col items-center gap-4">
                        <Link
                            href={home()}
                            className="flex flex-col items-center gap-2 font-medium group"
                        >
                            <div className="flex flex-col items-center gap-3">
                                <div className="flex aspect-square size-14 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-emerald-500 p-0.5 shadow-lg shadow-indigo-500/25 transition-transform duration-300 group-hover:scale-105">
                                    <div className="flex size-full items-center justify-center rounded-[10px] bg-neutral-950 dark:bg-neutral-900">
                                        <AppLogoIcon className="size-10 text-white" />
                                    </div>
                                </div>
                                <div className="mt-1 flex flex-col items-center text-center">
                                    <span className="font-black text-2xl tracking-tight bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-700 bg-clip-text text-transparent dark:from-neutral-50 dark:via-neutral-100 dark:to-neutral-300">
                                        SIMAKOM BCA
                                    </span>
                                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-extrabold uppercase tracking-[0.2em] mt-1">
                                        Bumi Citra Alam
                                    </span>
                                </div>
                            </div>
                            <span className="sr-only">SIMAKOM BCA</span>
                        </Link>

                        <div className="space-y-1 text-center mt-2">
                            <h1 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">{title}</h1>
                            <p className="text-center text-xs text-muted-foreground max-w-[280px]">
                                {description}
                            </p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
