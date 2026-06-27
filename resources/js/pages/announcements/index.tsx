import React, { useState } from 'react';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { 
    Megaphone, 
    Calendar, 
    Plus, 
    User, 
    MapPin, 
    Clock, 
    Trash2,
    Info,
    CalendarDays
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ConfirmModal } from '@/components/confirm-modal';

interface Announcement {
    id: number;
    title: string;
    content: string;
    image_path: string | null;
    created_at: string;
    author?: {
        name: string;
    };
}

interface Agenda {
    id: number;
    title: string;
    description: string;
    event_date: string;
    location: string;
}

interface Props {
    announcements: {
        data: Announcement[];
        total: number;
    };
    agendas: {
        data: Agenda[];
        total: number;
    };
}

export default function AnnouncementsIndex({ announcements, agendas }: Props) {
    const { auth } = usePage().props;
    const userRole = (auth?.user?.role as string) || 'warga';
    const isWarga = userRole === 'warga';

    // Modals State
    const [isAnnounceOpen, setIsAnnounceOpen] = useState(false);
    const [isAgendaOpen, setIsAgendaOpen] = useState(false);

    // Forms Setup
    const announceForm = useForm({
        title: '',
        content: '',
        image_path: '',
    });

    const agendaForm = useForm({
        title: '',
        description: '',
        event_date: '',
        location: '',
    });

    const handleAnnounceSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        announceForm.post('/announcements/announcement', {
            onSuccess: () => {
                toast.success('Pengumuman berhasil diterbitkan');
                setIsAnnounceOpen(false);
                announceForm.reset();
            },
            onError: () => toast.error('Gagal menerbitkan pengumuman.')
        });
    };

    const handleAgendaSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        agendaForm.post('/announcements/agenda', {
            onSuccess: () => {
                toast.success('Agenda kegiatan berhasil dijadwalkan');
                setIsAgendaOpen(false);
                agendaForm.reset();
            },
            onError: () => toast.error('Gagal membuat agenda.')
        });
    };

    // Confirm Delete States
    const [confirmAnnounceOpen, setConfirmAnnounceOpen] = useState(false);
    const [announceToDelete, setAnnounceToDelete] = useState<number | null>(null);

    const [confirmAgendaOpen, setConfirmAgendaOpen] = useState(false);
    const [agendaToDelete, setAgendaToDelete] = useState<number | null>(null);

    const triggerDeleteAnnouncement = (id: number) => {
        setAnnounceToDelete(id);
        setConfirmAnnounceOpen(true);
    };

    const executeDeleteAnnouncement = () => {
        if (!announceToDelete) return;
        router.delete(`/announcements/announcement/${announceToDelete}`, {
            onSuccess: () => {
                toast.success('Pengumuman berhasil dihapus');
                setConfirmAnnounceOpen(false);
                setAnnounceToDelete(null);
            },
            onError: () => toast.error('Gagal menghapus pengumuman')
        });
    };

    const triggerDeleteAgenda = (id: number) => {
        setAgendaToDelete(id);
        setConfirmAgendaOpen(true);
    };

    const executeDeleteAgenda = () => {
        if (!agendaToDelete) return;
        router.delete(`/announcements/agenda/${agendaToDelete}`, {
            onSuccess: () => {
                toast.success('Agenda berhasil dihapus');
                setConfirmAgendaOpen(false);
                setAgendaToDelete(null);
            },
            onError: () => toast.error('Gagal menghapus agenda')
        });
    };

    return (
        <>
            <Head title="Pengumuman & Agenda Komunitas" />
            <div className="relative w-full min-h-full pb-16 flex flex-col gap-6 p-6 overflow-hidden">
                
                {/* Modern Glowing Backdrop Blobs for Glassmorphism */}
                <div className="absolute top-10 left-10 size-96 rounded-full bg-blue-500/10 dark:bg-blue-600/15 blur-3xl -z-10" />
                <div className="absolute bottom-10 right-10 size-96 rounded-full bg-indigo-500/10 dark:bg-indigo-600/15 blur-3xl -z-10" />
                <div className="absolute top-[40%] right-[30%] size-96 rounded-full bg-purple-500/5 dark:bg-purple-600/10 blur-3xl -z-10" />

                {/* Header Section */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-950 dark:text-neutral-50 flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
                                <Megaphone className="size-8" />
                            </div>
                            Pengumuman & Agenda Warga
                        </h1>
                        <p className="mt-2 text-sm text-neutral-550 dark:text-neutral-400">
                            Papan bulletin digital terpadu untuk penyampaian surat edaran, berita, dan jadwal rapat warga.
                        </p>
                    </div>
                    
                    {/* Actions for Pengurus only */}
                    {!isWarga && (
                        <div className="flex items-center gap-3">
                            {/* Announce Dialog */}
                            <Dialog open={isAnnounceOpen} onOpenChange={setIsAnnounceOpen}>
                                <DialogTrigger asChild>
                                    <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white shadow-none hover:from-blue-700 hover:to-indigo-700 rounded-xl transition-all duration-300">
                                        <Plus className="mr-2 size-4" />
                                        Terbitkan Pengumuman
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md rounded-2xl shadow-none">
                                    <DialogHeader>
                                        <DialogTitle className="text-xl font-bold text-neutral-900 dark:text-white">Terbitkan Pengumuman Baru</DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={handleAnnounceSubmit} className="space-y-4 pt-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="title" className="block mb-2 text-sm font-semibold text-neutral-700 dark:text-neutral-300">Judul Pengumuman</Label>
                                            <Input
                                                id="title"
                                                value={announceForm.data.title}
                                                onChange={(e) => announceForm.setData('title', e.target.value)}
                                                required
                                                placeholder="Contoh: Kerja Bakti Massal RT 05"
                                                className="border-neutral-250 bg-white/80 text-neutral-900 placeholder:text-neutral-400 dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 focus-visible:ring-blue-500 rounded-lg shadow-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="content" className="block mb-2 text-sm font-semibold text-neutral-700 dark:text-neutral-300">Isi Pengumuman / Maklumat</Label>
                                            <textarea
                                                id="content"
                                                value={announceForm.data.content}
                                                onChange={(e) => announceForm.setData('content', e.target.value)}
                                                required
                                                rows={5}
                                                placeholder="Tulis maklumat lengkap untuk warga di sini..."
                                                className="flex w-full rounded-lg border border-neutral-250 bg-white/80 text-neutral-900 placeholder:text-neutral-400 px-3 py-2 text-sm shadow-none transition-colors focus-visible:outline-none dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 focus-visible:ring-1 focus-visible:ring-blue-500"
                                            />
                                        </div>
                                        <Button type="submit" disabled={announceForm.processing} className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-none">
                                            Terbitkan Sekarang
                                        </Button>
                                    </form>
                                </DialogContent>
                            </Dialog>

                            {/* Agenda Dialog */}
                            <Dialog open={isAgendaOpen} onOpenChange={setIsAgendaOpen}>
                                <DialogTrigger asChild>
                                    <Button className="bg-gradient-to-r from-indigo-600 to-violet-600 font-semibold text-white shadow-none hover:from-indigo-700 hover:to-violet-700 rounded-xl transition-all duration-300">
                                        <Plus className="mr-2 size-4" />
                                        Tambah Agenda
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md rounded-2xl shadow-none">
                                    <DialogHeader>
                                        <DialogTitle className="text-xl font-bold text-neutral-900 dark:text-white">Jadwalkan Agenda Kegiatan</DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={handleAgendaSubmit} className="space-y-4 pt-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="title" className="block mb-2 text-sm font-semibold text-neutral-700 dark:text-neutral-300">Judul Agenda</Label>
                                            <Input
                                                id="title"
                                                value={agendaForm.data.title}
                                                onChange={(e) => agendaForm.setData('title', e.target.value)}
                                                required
                                                placeholder="Contoh: Rapat Koordinasi Posyandu"
                                                className="border-neutral-250 bg-white/80 text-neutral-900 placeholder:text-neutral-400 dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 focus-visible:ring-indigo-500 rounded-lg shadow-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="description" className="block mb-2 text-sm font-semibold text-neutral-700 dark:text-neutral-300">Deskripsi Kegiatan</Label>
                                            <Input
                                                id="description"
                                                value={agendaForm.data.description}
                                                onChange={(e) => agendaForm.setData('description', e.target.value)}
                                                required
                                                placeholder="Tujuan agenda, perlengkapan yang dibawa..."
                                                className="border-neutral-250 bg-white/80 text-neutral-900 placeholder:text-neutral-400 dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 focus-visible:ring-indigo-500 rounded-lg shadow-none"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="event_date" className="block mb-2 text-sm font-semibold text-neutral-700 dark:text-neutral-300">Waktu / Jam</Label>
                                                <Input
                                                    id="event_date"
                                                    type="datetime-local"
                                                    value={agendaForm.data.event_date}
                                                    onChange={(e) => agendaForm.setData('event_date', e.target.value)}
                                                    required
                                                    className="border-neutral-250 bg-white/80 text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-100 focus-visible:ring-indigo-500 rounded-lg shadow-none"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="location" className="block mb-2 text-sm font-semibold text-neutral-700 dark:text-neutral-300">Lokasi Kegiatan</Label>
                                                <Input
                                                    id="location"
                                                    value={agendaForm.data.location}
                                                    onChange={(e) => agendaForm.setData('location', e.target.value)}
                                                    required
                                                    placeholder="Balai Warga, Lapangan, dll"
                                                    className="border-neutral-250 bg-white/80 text-neutral-900 placeholder:text-neutral-400 dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 focus-visible:ring-indigo-500 rounded-lg shadow-none"
                                                />
                                            </div>
                                        </div>
                                        <Button type="submit" disabled={agendaForm.processing} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-none">
                                            Simpan Agenda
                                        </Button>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    )}
                </div>

                {/* Dashboard Bulletin Grid */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    
                    {/* Left Column: Announcements list */}
                    <div className="lg:col-span-2 flex flex-col gap-4">
                        <div className="flex items-center gap-2.5 border-b border-neutral-200/80 dark:border-neutral-850 pb-3 mb-2">
                            <div className="p-1.5 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
                                <Megaphone className="size-5" />
                            </div>
                            <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">Papan Pengumuman Utama</h2>
                        </div>

                        {announcements.data.length > 0 ? (
                            announcements.data.map((announce) => (
                                <Card key={announce.id} className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none overflow-hidden hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300 rounded-2xl">
                                    <CardHeader className="pb-3 pt-5 px-6">
                                        <div className="flex justify-between items-start gap-4">
                                            <div>
                                                <CardTitle className="text-xl font-extrabold text-neutral-950 dark:text-white leading-tight">
                                                    {announce.title}
                                                </CardTitle>
                                                <div className="flex flex-wrap items-center gap-2 mt-2.5 text-xs text-neutral-500 dark:text-neutral-400 font-medium">
                                                    <span className="flex items-center gap-1.5 bg-neutral-100 dark:bg-neutral-800/60 px-2.5 py-1 rounded-lg">
                                                        <User className="size-3.5 text-neutral-500 dark:text-neutral-400" />
                                                        Oleh: {announce.author?.name || 'Administrator'}
                                                    </span>
                                                    <span className="hidden sm:inline text-neutral-300 dark:text-neutral-700">•</span>
                                                    <span className="flex items-center gap-1.5 bg-blue-50/60 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 px-2.5 py-1 rounded-lg">
                                                        <Clock className="size-3.5" />
                                                        {new Date(announce.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                    </span>
                                                </div>
                                            </div>
                                            {!isWarga && (
                                                <Button 
                                                    variant="outline" 
                                                    size="icon" 
                                                    className="size-9 rounded-xl border-neutral-200 bg-white hover:bg-rose-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-rose-950/20 text-neutral-500 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0 shadow-none transition-all duration-300"
                                                    onClick={() => triggerDeleteAnnouncement(announce.id)}
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-2 pb-6 px-6">
                                        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300 whitespace-pre-line bg-neutral-50/50 dark:bg-neutral-950/10 p-4 rounded-xl border border-neutral-100 dark:border-neutral-800/40">
                                            {announce.content}
                                        </p>
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <Card className="p-8 text-center border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 text-neutral-400 rounded-2xl shadow-none">
                                <Info className="size-8 text-neutral-300 dark:text-neutral-500 mx-auto mb-2" />
                                Belum ada pengumuman resmi yang diterbitkan.
                            </Card>
                        )}
                    </div>

                    {/* Right Column: Calendars / Agendas */}
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-2.5 border-b border-neutral-200/80 dark:border-neutral-850 pb-3 mb-2">
                            <div className="p-1.5 rounded-lg bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400">
                                <CalendarDays className="size-5" />
                            </div>
                            <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">Kalender Agenda RT</h2>
                        </div>

                        {agendas.data.length > 0 ? (
                            agendas.data.map((agenda) => (
                                <Card key={agenda.id} className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none overflow-hidden hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-300 rounded-2xl border-l-4 border-l-indigo-500 dark:border-l-indigo-500">
                                    <CardHeader className="pb-3 pt-5 px-5">
                                        <div className="flex justify-between items-start gap-4">
                                            <CardTitle className="text-md font-bold text-neutral-950 dark:text-white leading-snug">
                                                {agenda.title}
                                            </CardTitle>
                                            {!isWarga && (
                                                <Button 
                                                    variant="outline" 
                                                    size="icon" 
                                                    className="size-8 rounded-lg border-neutral-200 bg-white hover:bg-rose-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-rose-950/20 text-neutral-500 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0 shadow-none transition-all"
                                                    onClick={() => triggerDeleteAgenda(agenda.id)}
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4 pb-5 px-5">
                                        <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                                            {agenda.description}
                                        </p>
                                        <div className="flex flex-col gap-2 pt-3 border-t border-neutral-105 dark:border-neutral-800/60 text-[11px] text-neutral-500 dark:text-neutral-400 font-semibold">
                                            <div className="flex items-center gap-2 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/20 px-2.5 py-1.5 rounded-lg">
                                                <Clock className="size-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
                                                <span>
                                                    {new Date(agenda.event_date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })} pukul {new Date(agenda.event_date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-900/20 px-2.5 py-1.5 rounded-lg">
                                                <MapPin className="size-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                                                <span>Lokasi: {agenda.location}</span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <Card className="p-8 text-center border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 text-neutral-400 rounded-2xl shadow-none">
                                <Calendar className="size-8 text-neutral-300 dark:text-neutral-500 mx-auto mb-2" />
                                Tidak ada agenda kegiatan mendatang.
                            </Card>
                        )}
                    </div>

                </div>

                <ConfirmModal
                    isOpen={confirmAnnounceOpen}
                    onClose={() => setConfirmAnnounceOpen(false)}
                    onConfirm={executeDeleteAnnouncement}
                    title="Hapus Pengumuman?"
                    description="Tindakan ini akan menghapus postingan pengumuman secara permanen dari papan bulletin warga."
                    confirmText="Hapus Pengumuman"
                    type="danger"
                />

                <ConfirmModal
                    isOpen={confirmAgendaOpen}
                    onClose={() => setConfirmAgendaOpen(false)}
                    onConfirm={executeDeleteAgenda}
                    title="Hapus Agenda Kegiatan?"
                    description="Tindakan ini akan membatalkan dan menghapus agenda kegiatan dari kalender perumahan."
                    confirmText="Hapus Agenda"
                    type="danger"
                />

            </div>
        </>
    );
}
