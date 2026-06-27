
import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { home } from '@/routes';

export default function AuthCardLayout({
    children,
    title,
    description,
}: PropsWithChildren<{
    name?: string;
    title?: string;
    description?: string;
}>) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
            <div className="flex w-full max-w-md flex-col gap-6">
                <Link
                    href={home()}
                    className="flex flex-col items-center gap-2 self-center font-medium group"
                >
                    <div className="flex aspect-square size-12 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-emerald-500 p-0.5 shadow-md shadow-indigo-500/25 transition-transform duration-300 group-hover:scale-105">
                        <div className="flex size-full items-center justify-center rounded-[10px] bg-neutral-950 dark:bg-neutral-900">
                            <AppLogoIcon className="size-8 text-white" />
                        </div>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="font-extrabold text-lg tracking-tight text-neutral-900 dark:text-neutral-50">
                            SIMAKOM BCA
                        </span>
                        <span className="text-[8px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest mt-0.5">
                            Bumi Citra Alam
                        </span>
                    </div>
                </Link>

                <div className="flex flex-col gap-6">
                    <Card className="rounded-xl">
                        <CardHeader className="px-10 pt-8 pb-0 text-center">
                            <CardTitle className="text-xl">{title}</CardTitle>
                            <CardDescription>{description}</CardDescription>
                        </CardHeader>
                        <CardContent className="px-10 py-8">
                            {children}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
