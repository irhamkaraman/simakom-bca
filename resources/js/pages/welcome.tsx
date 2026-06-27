import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login } from '@/routes';
import { register } from '@/routes';

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Welcome" />
            <div className="flex min-h-screen flex-col items-center bg-[#FDFDFC] p-6 text-[#1b1b18] lg:justify-center lg:p-8 dark:bg-[#0a0a0a]">
                <header className="mb-6 w-full max-w-[335px] text-sm not-has-[nav]:hidden lg:max-w-4xl">
                    <nav className="flex items-center justify-end gap-4">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="inline-block rounded-sm border border-[#19140035] px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#1915014a] dark:border-[#3E3E3A] dark:text-[#EDEDEC] dark:hover:border-[#62605b]"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="inline-block rounded-sm border border-transparent px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#19140035] dark:text-[#EDEDEC] dark:hover:border-[#3E3E3A]"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={register()}
                                    className="inline-block rounded-sm border border-[#19140035] px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#1915014a] dark:border-[#3E3E3A] dark:text-[#EDEDEC] dark:hover:border-[#62605b]"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </nav>
                </header>
                <div className="flex w-full items-center justify-center opacity-100 transition-opacity duration-750 lg:grow starting:opacity-0">
                    <main className="flex w-full max-w-[335px] flex-col-reverse lg:max-w-4xl lg:flex-row">
                        <div className="flex-1 rounded-br-lg rounded-bl-lg bg-white p-6 pb-12 text-[13px] leading-[20px] shadow-[inset_0px_0px_0px_1px_rgba(26,26,0,0.16)] lg:rounded-tl-lg lg:rounded-br-none lg:p-20 dark:bg-[#161615] dark:text-[#EDEDEC] dark:shadow-[inset_0px_0px_0px_1px_#fffaed2d]">
                            <h1 className="mb-2 text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
                                Selamat Datang di SIMAKOM BCA
                            </h1>
                            <p className="mb-6 text-[#706f6c] dark:text-[#A1A09A] leading-relaxed text-sm">
                                Portal manajemen warga Perumahan Bumi Citra Alam. Kelola iuran kas, sensus kependudukan, pengarsipan dokumen resmi, agenda rapat RT, dan pengaduan warga secara real-time.
                            </p>
                            
                            <ul className="mb-6 flex flex-col gap-3">
                                <li className="relative flex items-center gap-3">
                                    <span className="flex h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500 shadow-sm" />
                                    <span className="text-neutral-700 dark:text-neutral-300 text-[12px] leading-relaxed">
                                        <strong>Sensus Kependudukan</strong> & Unit Hunian
                                    </span>
                                </li>
                                <li className="relative flex items-center gap-3">
                                    <span className="flex h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500 shadow-sm" />
                                    <span className="text-neutral-700 dark:text-neutral-300 text-[12px] leading-relaxed">
                                        <strong>Keuangan & Iuran</strong> yang Transparan
                                    </span>
                                </li>
                                <li className="relative flex items-center gap-3">
                                    <span className="flex h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500 shadow-sm" />
                                    <span className="text-neutral-700 dark:text-neutral-300 text-[12px] leading-relaxed">
                                        <strong>Aspirasi Warga</strong>, Agenda RT & Notulen
                                    </span>
                                </li>
                            </ul>
                            
                            <div className="mt-8 flex flex-wrap gap-3">
                                {auth.user ? (
                                    <Link
                                        href={dashboard()}
                                        className="inline-block rounded-lg border border-[#F53003] bg-[#F53003] px-6 py-2 text-sm font-semibold leading-normal text-white hover:bg-[#ff4422] transition-colors shadow-md shadow-[#F53003]/20"
                                    >
                                        Masuk ke Dashboard Warga
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={login()}
                                            className="inline-block rounded-lg border border-[#F53003] bg-[#F53003] px-6 py-2 text-sm font-semibold leading-normal text-white hover:bg-[#ff4422] transition-colors shadow-md shadow-[#F53003]/20"
                                        >
                                            Masuk Portal
                                        </Link>
                                        <Link
                                            href={register()}
                                            className="inline-block rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent px-6 py-2 text-sm font-semibold leading-normal text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                                        >
                                            Daftar Akun Baru
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="relative -mb-px aspect-[335/364] w-full shrink-0 overflow-hidden rounded-t-lg bg-[#fff2f2] lg:mb-0 lg:-ml-px lg:aspect-auto lg:w-[438px] lg:rounded-t-none lg:rounded-r-lg dark:bg-[#1D0002] flex items-center justify-center">
                            {/* SIMAKOM BCA Typography Graphics (replacing Laravel 13) */}
                            <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center select-none">
                                {/* Ambient Background Glow */}
                                <div className="absolute inset-0 bg-radial-gradient from-[#f53003]/10 to-transparent dark:from-[#f61500]/5 pointer-events-none" />
                                
                                {/* Giant stylized logo overlay */}
                                <div className="absolute inset-0 flex items-center justify-center opacity-10 dark:opacity-20 pointer-events-none">
                                    <span className="font-mono text-[200px] font-black tracking-tighter text-[#F53003] dark:text-[#FF750F] leading-none">
                                        BCA
                                    </span>
                                </div>
                                
                                {/* Layered glowing outlined BCA to mimic "13" */}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <svg className="w-full h-full" viewBox="0 0 440 392" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <text
                                            x="50%"
                                            y="65%"
                                            textAnchor="middle"
                                            fontSize="170"
                                            fontWeight="900"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            fill="none"
                                            letterSpacing="-0.06em"
                                            className="text-[#1B1B18]/15 dark:text-[#FF750F]/20 font-sans"
                                        >
                                            BCA
                                        </text>
                                        <text
                                            x="49.5%"
                                            y="64.5%"
                                            textAnchor="middle"
                                            fontSize="170"
                                            fontWeight="900"
                                            stroke="#F53003"
                                            strokeWidth="1.5"
                                            fill="none"
                                            letterSpacing="-0.06em"
                                            className="opacity-40 dark:opacity-30 font-sans"
                                        >
                                            BCA
                                        </text>
                                        <text
                                            x="49%"
                                            y="64%"
                                            textAnchor="middle"
                                            fontSize="170"
                                            fontWeight="900"
                                            stroke="#FF750F"
                                            strokeWidth="1"
                                            fill="none"
                                            letterSpacing="-0.06em"
                                            className="opacity-50 dark:opacity-40 font-sans"
                                        >
                                            BCA
                                        </text>
                                    </svg>
                                </div>

                                {/* Main Foreground Brand Content */}
                                <div className="relative z-10 flex flex-col items-center gap-1.5">
                                    {/* Rotating Glowing Icon Frame */}
                                    <div className="flex aspect-square size-20 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#F53003] via-[#ff6b4a] to-[#ffaa00] p-0.5 shadow-xl shadow-[#F53003]/25 dark:shadow-[#F53003]/10 transform transition-transform duration-700 hover:rotate-[360deg] cursor-pointer">
                                        <div className="flex size-full items-center justify-center rounded-[14px] bg-[#fff2f2] dark:bg-[#1D0002]">
                                            <svg
                                                className="size-12 text-[#F53003] dark:text-[#FF750F]"
                                                viewBox="0 0 48 48"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <defs>
                                                    <linearGradient id="logo-grad-welcome" x1="0%" y1="0%" x2="100%" y2="100%">
                                                        <stop offset="0%" stopColor="#F53003" />
                                                        <stop offset="100%" stopColor="#FF750F" />
                                                    </linearGradient>
                                                </defs>
                                                <path
                                                    d="M24 2L6 12.5v21L24 44l18-10.5v-21L24 2z"
                                                    fill="url(#logo-grad-welcome)"
                                                />
                                                <path
                                                    d="M24 5.5L9.5 14v20L24 40.5l14.5-6.5v-20L24 5.5z"
                                                    fill="#1D0002"
                                                    className="dark:fill-[#1C0001] fill-white"
                                                />
                                                <path
                                                    d="M24 13L15 21h4v11h4V22h2v10h4V21h4l-9-8z"
                                                    fill="url(#logo-grad-welcome)"
                                                />
                                                <circle cx="24" cy="18" r="2.5" fill="#ffffff" />
                                            </svg>
                                        </div>
                                    </div>
                                    
                                    <div className="mt-4 flex flex-col items-center">
                                        <h2 className="text-4xl font-extrabold tracking-tight text-[#1b1b18] dark:text-[#ffffff] uppercase leading-none">
                                            SIMAKOM
                                        </h2>
                                        <h3 className="text-5xl font-black tracking-tighter text-[#F53003] dark:text-[#FF750F] mt-1 leading-none">
                                            BCA
                                        </h3>
                                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 font-extrabold uppercase tracking-[0.3em] mt-3 bg-neutral-200/50 dark:bg-neutral-800/40 px-3 py-1 rounded-full">
                                            Bumi Citra Alam
                                        </span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="absolute inset-0 rounded-t-lg shadow-[inset_0px_0px_0px_1px_rgba(26,26,0,0.16)] lg:rounded-t-none lg:rounded-r-lg dark:shadow-[inset_0px_0px_0px_1px_#fffaed2d]"></div>
                        </div>
                    </main>
                </div>
                <div className="hidden h-14.5 lg:block"></div>
            </div>
        </>
    );
}
