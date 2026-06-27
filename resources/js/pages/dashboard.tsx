import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { 
    Users, 
    Home, 
    Coins, 
    MessageSquare, 
    Calendar, 
    Megaphone, 
    ArrowRight,
    TrendingUp,
    Shield,
    DollarSign,
    CheckCircle2,
    Clock,
    AlertCircle,
    User,
    PlusCircle,
    Sparkles,
    Eye
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface Props {
    stats: {
        residents_count: number;
        properties_count: number;
        occupied_properties: number;
        occupancy_rate: number;
        saldo_kas: number;
        pending_payments_count: number;
        open_complaints_count: number;
    };
    upcoming_agendas: Array<{
        id: number;
        title: string;
        description: string;
        event_date: string;
        location: string;
    }>;
    recent_announcements: Array<{
        id: number;
        title: string;
        content: string;
        created_at: string;
        author?: {
            name: string;
        };
    }>;
    role_data: {
        resident_id?: number;
        property?: {
            block: string;
            number: string;
        } | null;
        unpaid_bills_count?: number;
        unpaid_bills?: Array<{
            id: number;
            amount: number;
            month: number;
            year: number;
        }>;
        complaints_count?: number;
    };
}

export default function Dashboard({ stats, upcoming_agendas, recent_announcements, role_data }: Props) {
    const { auth } = usePage().props;
    const user = auth.user;
    const userRole = (user?.role as string) || 'warga';
    const isWarga = userRole === 'warga';

    const [selectedAnnounce, setSelectedAnnounce] = useState<any>(null);

    const formatIDR = (num: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(num);
    };

    const getMonthName = (monthNum: number) => {
        const monthNames = [
            'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
            'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ];
        return monthNames[monthNum - 1] || '';
    };

    return (
        <>
            <Head title="Dashboard SIMAKOM" />
            <div className="relative w-full min-h-full pb-16 flex flex-col gap-6 p-6 overflow-hidden">
                
                {/* Modern Glowing Backdrop Blobs for Glassmorphism */}
                <div className="absolute top-10 left-10 size-96 rounded-full bg-blue-500/10 dark:bg-blue-600/15 blur-3xl -z-10" />
                <div className="absolute bottom-10 right-10 size-96 rounded-full bg-indigo-500/10 dark:bg-indigo-600/15 blur-3xl -z-10" />
                <div className="absolute top-[40%] right-[30%] size-96 rounded-full bg-purple-500/5 dark:bg-purple-600/10 blur-3xl -z-10" />

                {/* 1. Header & Welcome Banner */}
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 p-8 text-white shadow-none">
                    <div className="absolute right-0 top-0 size-64 rounded-full bg-white/5 -translate-y-8 translate-x-8 blur-2xl" />
                    <div className="absolute left-1/3 bottom-0 size-48 rounded-full bg-indigo-500/10 blur-3xl" />
                    
                    <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div className="max-w-2xl">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold backdrop-blur-md border border-white/10">
                                <Shield className="size-3.5 text-amber-300 animate-pulse" />
                                Portal Keamanan Terintegrasi • Peran: {userRole.toUpperCase()}
                            </span>
                            <h1 className="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight">
                                Selamat Datang, {user?.name}!
                            </h1>
                            <p className="mt-2 text-sm text-blue-100/90 leading-relaxed">
                                {userRole === 'warga' && `Akses iuran, pengaduan, agenda kegiatan, dan layanan dokumen resmi di lingkungan Perumahan Bumi Citra Alam.`}
                                {userRole === 'admin' && `Panel kendali super user. Monitor data warga, kelola tagihan iuran bulanan, verifikasi transfer keuangan, dan kelola keluhan.`}
                                {userRole === 'bendahara' && `Kelola rekapitulasi iuran bulanan warga, catat pengeluaran operasional RT, dan audit laporan keuangan.`}
                                {userRole === 'sekretaris' && `Kelola persuratan, arsip dokumen, notulen rapat bulanan, pengumuman, dan agenda kegiatan.`}
                                {userRole === 'pimpinan' && `Pantau dashboard analitik kas RT, evaluasi pertumbuhan data warga, dan tinjau keluhan warga.`}
                            </p>
                        </div>
                        <Sparkles className="size-16 text-white/20 shrink-0 self-end md:self-center hidden md:block" />
                    </div>
                </div>

                {/* 2. Specific Warga Alerts Section */}
                {userRole === 'warga' && role_data?.unpaid_bills_count && role_data.unpaid_bills_count > 0 && (
                    <div className="rounded-xl border border-rose-200/50 bg-rose-50/40 p-4 dark:border-rose-900/40 dark:bg-rose-950/20 backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-none">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="size-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                            <div>
                                <h3 className="font-bold text-rose-900 dark:text-rose-300">
                                    Ada {role_data.unpaid_bills_count} Tagihan Iuran Belum Terbayar!
                                </h3>
                                <p className="text-xs text-rose-800/80 dark:text-rose-300/70 mt-0.5">
                                    Bulan aktif: {role_data.unpaid_bills?.map(b => `${getMonthName(b.month)} ${b.year}`).join(', ')}. Segera lakukan transfer untuk menghindari tunggakan.
                                </p>
                            </div>
                        </div>
                        <Button asChild className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs h-9 shrink-0 shadow-none">
                            <Link href="/finance">
                                Bayar Sekarang
                                <ArrowRight className="ml-1.5 size-3.5" />
                            </Link>
                        </Button>
                    </div>
                )}

                {/* 3. Role-Based Quick Metrics Cards */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    
                    {/* Warga View Metrics */}
                    {userRole === 'warga' ? (
                        <>
                            <Card className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none">
                                <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                                    <CardTitle className="text-xs font-bold uppercase text-neutral-400">Unit Tempat Tinggal</CardTitle>
                                    <div className="bg-blue-500/10 dark:bg-blue-500/20 p-2 rounded-xl text-blue-500 shrink-0">
                                        <Home className="size-4.5" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-extrabold text-neutral-900 dark:text-white mt-1">
                                        {role_data?.property ? `Blok ${role_data.property.block} - No. ${role_data.property.number}` : 'Belum Ditentukan'}
                                    </div>
                                    <p className="text-[10px] text-neutral-400 mt-1.5 font-medium">SIMAKOM Terdaftar</p>
                                </CardContent>
                            </Card>

                            <Card className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none">
                                <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                                    <CardTitle className="text-xs font-bold uppercase text-neutral-400">Tagihan Belum Bayar</CardTitle>
                                    <div className="bg-amber-500/10 dark:bg-amber-500/20 p-2 rounded-xl text-amber-500 shrink-0">
                                        <Clock className="size-4.5" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-extrabold text-neutral-900 dark:text-white mt-1">
                                        {role_data?.unpaid_bills_count || 0} Invoice
                                    </div>
                                    <p className="text-[10px] text-neutral-400 mt-1.5 font-medium">Nominal per bulan Rp 150.000</p>
                                </CardContent>
                            </Card>

                            <Card className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none">
                                <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                                    <CardTitle className="text-xs font-bold uppercase text-neutral-400">Pengaduan Saya</CardTitle>
                                    <div className="bg-rose-500/10 dark:bg-rose-500/20 p-2 rounded-xl text-rose-500 shrink-0">
                                        <MessageSquare className="size-4.5" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-extrabold text-neutral-900 dark:text-white mt-1">
                                        {role_data?.complaints_count || 0} Tiket
                                    </div>
                                    <p className="text-[10px] text-neutral-400 mt-1.5 font-medium">Aspirasi ke pengurus RT</p>
                                </CardContent>
                            </Card>

                            <Card className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none">
                                <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                                    <CardTitle className="text-xs font-bold uppercase text-neutral-400">Kas RT Publik</CardTitle>
                                    <div className="bg-emerald-500/10 dark:bg-emerald-500/20 p-2 rounded-xl text-emerald-500 shrink-0">
                                        <Coins className="size-4.5" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-extrabold text-neutral-900 dark:text-white mt-1">
                                        {formatIDR(stats.saldo_kas)}
                                    </div>
                                    <p className="text-[10px] text-neutral-400 mt-1.5 font-medium">Transparansi Keuangan Terbuka</p>
                                </CardContent>
                            </Card>
                        </>
                    ) : (
                        /* Admin/Pengurus View Metrics */
                        <>
                            <Card className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none">
                                <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                                    <CardTitle className="text-xs font-bold uppercase text-neutral-400">Total Warga Aktif</CardTitle>
                                    <div className="bg-blue-500/10 dark:bg-blue-500/20 p-2 rounded-xl text-blue-500 shrink-0">
                                        <Users className="size-4.5" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-extrabold text-neutral-900 dark:text-white mt-1">
                                        {stats.residents_count} Jiwa
                                    </div>
                                    <p className="text-[10px] text-neutral-400 mt-1.5 font-medium">Status Kependudukan Aktif</p>
                                </CardContent>
                            </Card>

                            <Card className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none">
                                <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                                    <CardTitle className="text-xs font-bold uppercase text-neutral-400">Okupansi Properti</CardTitle>
                                    <div className="bg-indigo-500/10 dark:bg-indigo-500/20 p-2 rounded-xl text-indigo-500 shrink-0">
                                        <Home className="size-4.5" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-extrabold text-neutral-900 dark:text-white mt-1">
                                        {stats.occupancy_rate}%
                                    </div>
                                    <p className="text-[10px] text-neutral-400 mt-1.5 font-medium">Terisi: {stats.occupied_properties} dari {stats.properties_count} Unit</p>
                                </CardContent>
                            </Card>

                            <Card className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none">
                                <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                                    <CardTitle className="text-xs font-bold uppercase text-neutral-400">Saldo Kas RT</CardTitle>
                                    <div className="bg-emerald-500/10 dark:bg-emerald-500/20 p-2 rounded-xl text-emerald-500 shrink-0">
                                        <Coins className="size-4.5" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-extrabold text-neutral-900 dark:text-white mt-1">
                                        {formatIDR(stats.saldo_kas)}
                                    </div>
                                    <p className="text-[10px] text-neutral-400 mt-1.5 font-medium">Treasury Reserves Kas RT</p>
                                </CardContent>
                            </Card>

                            <Card className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none">
                                <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                                    <CardTitle className="text-xs font-bold uppercase text-neutral-400">Pekerjaan Rumah</CardTitle>
                                    <div className="bg-amber-500/10 dark:bg-amber-500/20 p-2 rounded-xl text-amber-500 shrink-0">
                                        <TrendingUp className="size-4.5" />
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-1">
                                    <div className="text-lg font-extrabold text-neutral-900 dark:text-white flex flex-col gap-1.5">
                                        <div className="flex items-center">
                                            <Badge variant="outline" className="h-5 text-[9px] font-bold text-amber-600 border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900/30">
                                                {stats.pending_payments_count} Pending Bayar
                                            </Badge>
                                        </div>
                                        <div className="flex items-center">
                                            <Badge variant="outline" className="h-5 text-[9px] font-bold text-red-600 border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900/30">
                                                {stats.open_complaints_count} Pengaduan Open
                                            </Badge>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </>
                    )}

                </div>

                {/* 4. Quick Dial Shortcuts Panel (Admin/Bendahara/Sekretaris only) */}
                {!isWarga && (
                    <Card className="border-neutral-200 bg-white/70 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/20 shadow-none">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-2">
                                <PlusCircle className="size-4.5 text-blue-500" />
                                Pintasan Tindakan Cepat Pengurus
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-3">
                                {['admin', 'sekretaris'].includes(userRole) && (
                                    <Button variant="outline" size="sm" asChild className="hover:border-blue-300 dark:hover:border-blue-700 bg-white/50 dark:bg-neutral-900/50">
                                        <Link href="/residents/create">
                                            <Users className="mr-1.5 size-3.5 text-blue-500" />
                                            Registrasi Warga
                                        </Link>
                                    </Button>
                                )}
                                {['admin', 'bendahara'].includes(userRole) && (
                                    <Button variant="outline" size="sm" asChild className="hover:border-emerald-300 dark:hover:border-emerald-700 bg-white/50 dark:bg-neutral-900/50">
                                        <Link href="/finance">
                                            <Coins className="mr-1.5 size-3.5 text-emerald-500" />
                                            Catat Kas / Pembayaran
                                        </Link>
                                    </Button>
                                )}
                                {['admin', 'sekretaris'].includes(userRole) && (
                                    <>
                                        <Button variant="outline" size="sm" asChild className="hover:border-indigo-300 dark:hover:border-indigo-700 bg-white/50 dark:bg-neutral-900/50">
                                            <Link href="/announcements">
                                                <Megaphone className="mr-1.5 size-3.5 text-indigo-500" />
                                                Terbitkan Maklumat
                                            </Link>
                                        </Button>
                                        <Button variant="outline" size="sm" asChild className="hover:border-violet-300 dark:hover:border-violet-700 bg-white/50 dark:bg-neutral-900/50">
                                            <Link href="/announcements">
                                                <Calendar className="mr-1.5 size-3.5 text-violet-500" />
                                                Jadwalkan Rapat / Kegiatan
                                            </Link>
                                        </Button>
                                    </>
                                )}
                                <Button variant="outline" size="sm" asChild className="hover:border-rose-300 dark:hover:border-rose-700 bg-white/50 dark:bg-neutral-900/50">
                                    <Link href="/complaints">
                                        <MessageSquare className="mr-1.5 size-3.5 text-rose-500" />
                                        Pusat Pengaduan Warga
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* 5. Bulletins & Agendas Grid Split */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    
                    {/* Left: Announcements */}
                    <Card className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none flex flex-col">
                        <CardHeader className="pb-3 border-b border-neutral-100 dark:border-neutral-800/60">
                            <CardTitle className="text-lg font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-2">
                                <Megaphone className="size-4.5 text-blue-500" />
                                Pengumuman Lingkungan BCA
                            </CardTitle>
                            <CardDescription>Maklumat dan surat edaran pengurus RT terbaru.</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-4 flex-1 space-y-4">
                            {recent_announcements.length > 0 ? (
                                recent_announcements.map((announce) => (
                                    <div key={announce.id} className="pb-4 border-b border-neutral-100 last:border-0 last:pb-0 dark:border-neutral-800 flex flex-col justify-between gap-2">
                                        <div>
                                            <h4 className="font-bold text-neutral-950 dark:text-white leading-snug">
                                                {announce.title}
                                            </h4>
                                            <p className="text-xs text-neutral-500 mt-1 line-clamp-2 leading-relaxed">
                                                {announce.content}
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between gap-4 mt-1">
                                            <div className="flex items-center gap-2 text-[10px] text-neutral-400 font-semibold">
                                                <span className="flex items-center gap-1">
                                                    <User className="size-3 text-neutral-300" />
                                                    Oleh: {announce.author?.name || 'Sekretaris'}
                                                </span>
                                                <span>•</span>
                                                <span>{new Date(announce.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                                            </div>
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                onClick={() => setSelectedAnnounce(announce)}
                                                className="h-7 px-2.5 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50/50 dark:hover:bg-blue-950/20"
                                            >
                                                <Eye className="mr-1 size-3" />
                                                Lihat Detail
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-neutral-400 py-6 text-center">Belum ada pengumuman baru.</p>
                            )}
                        </CardContent>
                    </Card>
 
                    {/* Right: Upcoming Agendas */}
                    <Card className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none flex flex-col">
                        <CardHeader className="pb-3 border-b border-neutral-100 dark:border-neutral-800/60">
                            <CardTitle className="text-lg font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-2">
                                <Calendar className="size-4.5 text-indigo-500" />
                                Agenda Kegiatan Mendatang
                            </CardTitle>
                            <CardDescription>Jadwal Posyandu, rapat koordinasi RT, dan kerja bakti lingkungan.</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-4 flex-1 space-y-4">
                            {upcoming_agendas.length > 0 ? (
                                upcoming_agendas.map((agenda) => (
                                    <div key={agenda.id} className="flex gap-4 pb-4 border-b border-neutral-100 last:border-0 last:pb-0 dark:border-neutral-800">
                                        {/* Date Badge */}
                                        <div className="flex flex-col items-center justify-center size-12 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100/60 dark:border-indigo-900/30 shrink-0 text-indigo-600 dark:text-indigo-400 font-extrabold text-center">
                                            <span className="text-[10px] uppercase font-bold tracking-wider leading-none">
                                                {new Date(agenda.event_date).toLocaleDateString('id-ID', { month: 'short' })}
                                            </span>
                                            <span className="text-lg mt-0.5 leading-none">
                                                {new Date(agenda.event_date).getDate()}
                                            </span>
                                        </div>
                                        {/* Agenda Details */}
                                        <div>
                                            <h4 className="font-bold text-neutral-950 dark:text-white leading-snug">
                                                {agenda.title}
                                            </h4>
                                            <p className="text-xs text-neutral-500 mt-0.5">
                                                {agenda.description}
                                            </p>
                                            <div className="flex items-center gap-2 mt-2 text-[10px] text-neutral-400 font-semibold">
                                                <span>Waktu: {new Date(agenda.event_date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB</span>
                                                <span>•</span>
                                                <span>Lokasi: {agenda.location}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-neutral-400 py-6 text-center">Tidak ada agenda mendatang.</p>
                            )}
                        </CardContent>
                    </Card>

                </div>

                {/* 6. Premium Glass Detail Modal for Announcement */}
                <Dialog open={selectedAnnounce !== null} onOpenChange={(open) => !open && setSelectedAnnounce(null)}>
                    <DialogContent className="sm:max-w-[550px] border border-white/20 bg-white/95 backdrop-blur-lg dark:border-neutral-800/40 dark:bg-neutral-950/95 shadow-none">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-snug">
                                {selectedAnnounce?.title}
                            </DialogTitle>
                            <DialogDescription className="text-xs text-neutral-400 mt-1.5 flex flex-wrap items-center gap-2">
                                <span className="flex items-center gap-1">
                                    <User className="size-3 text-neutral-300" />
                                    Oleh: <strong>{selectedAnnounce?.author?.name || 'Sekretaris'}</strong>
                                </span>
                                <span>•</span>
                                <span>Diterbitkan: {selectedAnnounce && new Date(selectedAnnounce.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                            </DialogDescription>
                        </DialogHeader>
                        
                        <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800/60 max-h-[350px] overflow-y-auto pr-1">
                            <p className="text-sm text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap leading-relaxed">
                                {selectedAnnounce?.content}
                            </p>
                        </div>
                        
                        <div className="mt-6 flex justify-end">
                            <Button 
                                type="button" 
                                onClick={() => setSelectedAnnounce(null)}
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-none px-6"
                            >
                                Tutup Maklumat
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

            </div>
        </>
    );
}
