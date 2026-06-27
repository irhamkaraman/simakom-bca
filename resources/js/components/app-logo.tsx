import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <div className="flex items-center gap-2.5">
            <div className="flex aspect-square size-9 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-600 via-blue-600 to-emerald-500 p-0.5 shadow-md shadow-indigo-500/10 shrink-0">
                <div className="flex size-full items-center justify-center rounded-[6px] bg-neutral-950 dark:bg-neutral-900">
                    <AppLogoIcon className="size-7" />
                </div>
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50 text-sm">
                    SIMAKOM BCA
                </span>
                <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest mt-0.5">
                    Bumi Citra Alam
                </span>
            </div>
        </div>
    );
}
