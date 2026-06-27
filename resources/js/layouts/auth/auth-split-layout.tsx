import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;

    return (
        <div className="relative grid h-dvh flex-col items-center justify-center px-8 sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0">
            <div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r">
                <div className="absolute inset-0 bg-zinc-900" />
                <Link
                    href={home()}
                    className="relative z-20 flex items-center gap-2.5 text-lg font-bold group"
                >
                    <div className="flex aspect-square size-9 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-600 via-blue-600 to-emerald-500 p-0.5 shadow-md">
                        <div className="flex size-full items-center justify-center rounded-[6px] bg-neutral-950">
                            <AppLogoIcon className="size-6 text-white" />
                        </div>
                    </div>
                    <div className="flex flex-col leading-tight">
                        <span className="font-extrabold tracking-tight text-white">SIMAKOM BCA</span>
                        <span className="text-[8px] text-emerald-400 font-bold uppercase tracking-wider mt-0.5">Bumi Citra Alam</span>
                    </div>
                </Link>
            </div>
            <div className="w-full lg:p-8">
                <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
                    <Link
                        href={home()}
                        className="relative z-20 flex flex-col items-center justify-center gap-2 lg:hidden group"
                    >
                        <div className="flex aspect-square size-12 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-emerald-500 p-0.5 shadow-md">
                            <div className="flex size-full items-center justify-center rounded-[10px] bg-neutral-950 dark:bg-neutral-900">
                                <AppLogoIcon className="size-8 text-white" />
                            </div>
                        </div>
                        <div className="flex flex-col items-center leading-tight">
                            <span className="font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 text-sm">SIMAKOM BCA</span>
                            <span className="text-[8px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider mt-0.5">Bumi Citra Alam</span>
                        </div>
                    </Link>
                    <div className="flex flex-col items-start gap-2 text-left sm:items-center sm:text-center">
                        <h1 className="text-xl font-medium">{title}</h1>
                        <p className="text-sm text-balance text-muted-foreground">
                            {description}
                        </p>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
