import React, { useState } from 'react';
import { Head, useForm, usePage, router, Link } from '@inertiajs/react';
import {
    MessageSquare,
    Send,
    Trash2,
    CheckCircle,
    Clock,
    ShieldAlert,
    MessageCircleReply,
    ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { toast } from 'sonner';
import { ConfirmModal } from '@/components/confirm-modal';

interface Complaint {
    id: number;
    title: string;
    content: string;
    status: string;
    response: string | null;
    created_at: string;
    resident?: {
        name: string;
    } | null;
}

interface Props {
    complaints: {
        data: Complaint[];
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    filters: {
        status?: string;
        search?: string;
    };
    error?: string;
}

export default function ComplaintsIndex({ complaints, filters, error }: Props) {
    const { auth } = usePage().props;
    const userRole = (auth?.user?.role as string) || 'warga';
    const isWarga = userRole === 'warga';

    // 1. Complaint submission form (Warga only)
    const storeForm = useForm({
        title: '',
        content: '',
    });

    const handleStoreSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        storeForm.post('/complaints', {
            onSuccess: () => {
                toast.success('Laporan pengaduan berhasil dikirim ke pengurus');
                storeForm.reset();
            },
            onError: () => toast.error('Gagal mengirimkan pengaduan. Periksa kolom input.')
        });
    };

    // 2. Response form (Admin/Pengurus only)
    const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
    const [isResponseOpen, setIsResponseOpen] = useState(false);
    const responseForm = useForm({
        status: 'in_progress',
        response: '',
    });

    const handleOpenResponse = (complaint: Complaint) => {
        setSelectedComplaint(complaint);
        responseForm.setData({
            status: complaint.status,
            response: complaint.response || '',
        });
        setIsResponseOpen(true);
    };

    const handleResponseSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedComplaint) return;

        responseForm.post(`/complaints/${selectedComplaint.id}/status`, {
            onSuccess: () => {
                toast.success('Pengaduan berhasil ditanggapi');
                setIsResponseOpen(false);
                setSelectedComplaint(null);
            },
            onError: () => toast.error('Gagal memperbarui status pengaduan.')
        });
    };

    // Confirm Delete Modal States
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [complaintToDelete, setComplaintToDelete] = useState<number | null>(null);

    const triggerDelete = (id: number) => {
        setComplaintToDelete(id);
        setConfirmDeleteOpen(true);
    };

    const executeDelete = () => {
        if (!complaintToDelete) return;

        router.delete(`/complaints/${complaintToDelete}`, {
            onSuccess: () => {
                toast.success('Laporan berhasil dihapus');
                setConfirmDeleteOpen(false);
                setComplaintToDelete(null);
            },
            onError: () => toast.error('Gagal menghapus laporan')
        });
    };

    return (
        <>
            <Head title="Pusat Pengaduan Warga" />
            <div className="relative w-full min-h-full pb-16 flex flex-col gap-6 p-6 overflow-hidden">

                {/* Modern Glowing Backdrop Blobs for Glassmorphism */}
                <div className="absolute top-10 left-10 size-96 rounded-full bg-rose-500/10 dark:bg-rose-600/15 blur-3xl -z-10" />
                <div className="absolute bottom-10 right-10 size-96 rounded-full bg-red-500/10 dark:bg-red-600/15 blur-3xl -z-10" />
                <div className="absolute top-[40%] right-[30%] size-96 rounded-full bg-orange-500/5 dark:bg-orange-600/10 blur-3xl -z-10" />

                {/* Header Section */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-950 dark:text-neutral-50 flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400">
                                <MessageSquare className="size-8" />
                            </div>
                            Pusat Pengaduan & Aspirasi Warga
                        </h1>
                        <p className="mt-2 text-sm text-neutral-550 dark:text-neutral-400">
                            Laporkan gangguan keamanan, masalah kebersihan, prasarana mati, atau sampaikan aspirasi Anda langsung ke pengurus RT.
                        </p>
                    </div>
                </div>

                {error && (
                    <Card className="border-amber-200 bg-amber-50/50 p-4 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-300 rounded-2xl shadow-none">
                        {error}
                    </Card>
                )}

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">

                    {/* Left Column: Create Form (Warga only) or Quick Summary (Admin/Others) */}
                    <div>
                        {isWarga ? (
                            <Card className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none sticky top-6 rounded-2xl overflow-hidden hover:border-rose-300 dark:hover:border-rose-700 transition-all duration-300">
                                <CardHeader className="pb-4 pt-5 px-5 border-b border-neutral-100 dark:border-neutral-800/60">
                                    <CardTitle className="text-lg font-bold text-neutral-955 dark:text-neutral-50 flex items-center gap-2">
                                        <div className="p-1 rounded-lg bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400">
                                            <Send className="size-4" />
                                        </div>
                                        Ajukan Laporan Baru
                                    </CardTitle>
                                    <CardDescription className="text-neutral-500 dark:text-neutral-400">
                                        Laporan Anda akan di-review secara privat oleh Ketua RT & pengurus perumahan.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="pt-3.5 px-5 pb-5">
                                    <form onSubmit={handleStoreSubmit} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="title" className="block mb-2 text-sm font-semibold text-neutral-700 dark:text-neutral-300">Topik / Judul Gangguan</Label>
                                            <Input
                                                id="title"
                                                value={storeForm.data.title}
                                                onChange={(e) => storeForm.setData('title', e.target.value)}
                                                required
                                                placeholder="Contoh: Lampu Jalan Padam"
                                                className="border-neutral-250 bg-white/80 text-neutral-900 placeholder:text-neutral-400 dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 focus-visible:ring-rose-500 rounded-lg shadow-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="content" className="block mb-2 text-sm font-semibold text-neutral-700 dark:text-neutral-300">Deskripsi Kejadian / Keluhan</Label>
                                            <textarea
                                                id="content"
                                                value={storeForm.data.content}
                                                onChange={(e) => storeForm.setData('content', e.target.value)}
                                                required
                                                rows={6}
                                                placeholder="Jelaskan secara rinci lokasi kejadian dan kronologinya..."
                                                className="flex w-full rounded-lg border border-neutral-250 bg-white/80 text-neutral-900 placeholder:text-neutral-400 px-3 py-2 text-sm shadow-none transition-colors focus-visible:outline-none dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 focus-visible:ring-1 focus-visible:ring-rose-500"
                                            />
                                        </div>
                                        <Button
                                            type="submit"
                                            disabled={storeForm.processing}
                                            className="w-full mt-3 bg-gradient-to-r from-rose-600 to-red-600 font-semibold text-white shadow-none hover:from-rose-700 hover:to-red-700 rounded-xl transition-all duration-300"
                                        >
                                            Kirim Laporan
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>
                        ) : (
                            <Card className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none sticky top-6 rounded-2xl overflow-hidden hover:border-rose-300 dark:hover:border-rose-700 transition-all duration-300">
                                <CardHeader className="pb-4 pt-5 px-5 border-b border-neutral-100 dark:border-neutral-800/60">
                                    <CardTitle className="text-lg font-bold text-neutral-950 dark:text-neutral-50 flex items-center gap-2">
                                        <div className="p-1 rounded-lg bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400">
                                            <ShieldAlert className="size-4" />
                                        </div>
                                        Mode Peninjauan
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-5 px-5 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400 space-y-3 font-medium">
                                    <p>
                                        Anda sedang masuk sebagai <strong className="text-rose-600 dark:text-rose-400">{userRole.toUpperCase()}</strong>. Anda memiliki wewenang penuh untuk:
                                    </p>
                                    <ul className="list-disc pl-4 space-y-1.5 text-neutral-600 dark:text-neutral-400">
                                        <li>Membaca semua keluhan warga.</li>
                                        <li>Mengubah status laporan (Open → In Progress → Resolved).</li>
                                        <li>Menulis tanggapan/solusi resmi atas kendala yang dilaporkan.</li>
                                    </ul>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Right Column: Complaints List Feed */}
                    <div className="md:col-span-2 flex flex-col gap-4">
                        <div className="flex items-center justify-between border-b border-neutral-200/80 dark:border-neutral-850 pb-3 mb-2">
                            <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">Daftar Laporan Masuk ({complaints.total})</h2>
                        </div>

                        {complaints.data.length > 0 ? (
                            complaints.data.map((complaint) => (
                                <Card key={complaint.id} className="border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 shadow-none overflow-hidden hover:border-rose-300 dark:hover:border-rose-700 transition-all duration-300 rounded-2xl">
                                    <CardHeader className="pb-3 pt-5 px-6 border-b border-neutral-100/50 dark:border-neutral-800/30 bg-neutral-50/20 dark:bg-neutral-950/5">
                                        <div className="flex justify-between items-start gap-4">
                                            <div>
                                                <CardTitle className="text-lg font-bold text-neutral-950 dark:text-white leading-snug">
                                                    {complaint.title}
                                                </CardTitle>
                                                <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-neutral-500 dark:text-neutral-400 font-medium">
                                                    <span className="bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-md text-[11px]">
                                                        Oleh: {complaint.resident?.name || 'Warga'}
                                                    </span>
                                                    <span className="hidden sm:inline text-neutral-300 dark:text-neutral-700">•</span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="size-3 text-neutral-400" />
                                                        {new Date(complaint.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Status Badge */}
                                            <div className="flex items-center gap-2 shrink-0">
                                                <Badge className={`shadow-none border rounded-lg px-2.5 py-0.5 font-bold text-[10px] ${complaint.status === 'resolved' ? 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-200/50 dark:border-green-900/30 hover:bg-green-500/15' :
                                                        complaint.status === 'in_progress' ? 'bg-amber-500/10 text-amber-600 border-amber-200/50 dark:border-amber-900/30 hover:bg-amber-500/15' :
                                                            'bg-neutral-500/10 text-neutral-600 border-neutral-200/50 dark:border-neutral-800 hover:bg-neutral-500/15'
                                                    }`}>
                                                    {complaint.status === 'resolved' ? 'Selesai' : complaint.status === 'in_progress' ? 'Proses' : 'Menunggu'}
                                                </Badge>

                                                {/* Delete Button (Warga can delete if still open, Admin can always delete) */}
                                                {(isWarga && complaint.status === 'open' || !isWarga) && (
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-8 rounded-lg border-neutral-200 bg-white hover:bg-rose-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-rose-950/20 text-neutral-500 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0 shadow-none transition-all duration-300"
                                                        onClick={() => triggerDelete(complaint.id)}
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-5 pb-6 px-6 space-y-4">
                                        <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed whitespace-pre-line bg-neutral-50/30 dark:bg-neutral-950/5 p-4 rounded-xl border border-neutral-100/50 dark:border-neutral-800/40">
                                            {complaint.content}
                                        </p>

                                        {/* Administrator Response */}
                                        {complaint.response ? (
                                            <div className="rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/30 p-4 space-y-2">
                                                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-400">
                                                    <MessageCircleReply className="size-4" />
                                                    Tanggapan Pengurus:
                                                </div>
                                                <p className="text-xs text-emerald-800/90 dark:text-emerald-300 leading-relaxed whitespace-pre-line font-medium">
                                                    {complaint.response}
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="text-xs text-neutral-400 dark:text-neutral-500 flex items-center gap-1.5 font-medium px-1">
                                                <Clock className="size-3.5" />
                                                Belum ada tanggapan resmi dari pengurus.
                                            </div>
                                        )}

                                        {/* Admin Action (Give Response Dialog) */}
                                        {!isWarga && (
                                            <div className="flex justify-end pt-3 border-t border-neutral-100 dark:border-neutral-800/60">
                                                <Button
                                                    onClick={() => handleOpenResponse(complaint)}
                                                    className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-8.5 font-semibold text-xs px-4 py-1.5 flex items-center gap-1.5 shadow-none transition-all duration-300"
                                                >
                                                    <MessageCircleReply className="size-3.5" />
                                                    Tanggapi Pengaduan
                                                </Button>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <Card className="p-12 text-center border-neutral-200 bg-white/90 backdrop-blur-md dark:border-neutral-800/40 dark:bg-neutral-900/50 text-neutral-400 dark:text-neutral-500 rounded-2xl shadow-none">
                                <MessageSquare className="size-10 text-neutral-300 dark:text-neutral-500 mx-auto mb-2" />
                                Belum ada laporan keluhan warga.
                            </Card>
                        )}

                        {/* Pagination */}
                        {complaints.total > 10 && (
                            <div className="flex items-center justify-between border-t border-neutral-200 px-6 py-4 dark:border-neutral-800">
                                <span className="text-xs text-neutral-500">
                                    Menampilkan {complaints.data.length} dari {complaints.total} laporan
                                </span>
                                <div className="flex items-center gap-2">
                                    {complaints.links.map((link, idx) => {
                                        if (link.url === null) return null;
                                        return (
                                            <Button
                                                key={idx}
                                                variant={link.active ? 'default' : 'outline'}
                                                size="sm"
                                                asChild
                                                className="h-8"
                                            >
                                                <Link
                                                    href={link.url}
                                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                                />
                                            </Button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                </div>

                {/* Response / Verify Dialog (Admin only) */}
                {selectedComplaint && (
                    <Dialog open={isResponseOpen} onOpenChange={setIsResponseOpen}>
                        <DialogContent className="border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md rounded-2xl shadow-none">
                            <DialogHeader>
                                <DialogTitle className="text-xl font-bold text-neutral-900 dark:text-white">Tanggapi Pengaduan Warga</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleResponseSubmit} className="space-y-4 pt-4">
                                <div className="space-y-2">
                                    <Label className="text-neutral-700 dark:text-neutral-300">Topik Laporan</Label>
                                    <div className="rounded-xl border border-neutral-200 dark:border-neutral-850 p-3 bg-neutral-50/50 dark:bg-neutral-950/10 font-bold text-sm text-neutral-900 dark:text-white">
                                        {selectedComplaint.title}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="status" className="text-neutral-700 dark:text-neutral-300">Perbarui Status</Label>
                                    <SearchableSelect
                                        options={[
                                            { value: 'open', label: 'Menunggu (Open)' },
                                            { value: 'in_progress', label: 'Dalam Proses (In Progress)' },
                                            { value: 'resolved', label: 'Selesai (Resolved)' },
                                        ]}
                                        value={responseForm.data.status}
                                        onChange={(val) => responseForm.setData('status', val)}
                                        placeholder="Pilih status..."
                                        searchPlaceholder="Cari..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="response" className="text-neutral-700 dark:text-neutral-300">Tanggapan Resmi Pengurus</Label>
                                    <textarea
                                        id="response"
                                        value={responseForm.data.response}
                                        onChange={(e) => responseForm.setData('response', e.target.value)}
                                        required
                                        rows={5}
                                        placeholder="Tuliskan tindakan atau solusi resmi di sini..."
                                        className="flex w-full rounded-lg border border-neutral-250 bg-white/80 text-neutral-900 placeholder:text-neutral-400 px-3 py-2 text-sm shadow-none transition-colors focus-visible:outline-none dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-105 dark:placeholder:text-neutral-500 focus-visible:ring-1 focus-visible:ring-indigo-500"
                                    />
                                </div>
                                <Button type="submit" disabled={responseForm.processing} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-none">
                                    Kirim Tanggapan
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                )}

                <ConfirmModal
                    isOpen={confirmDeleteOpen}
                    onClose={() => setConfirmDeleteOpen(false)}
                    onConfirm={executeDelete}
                    title="Hapus Laporan Pengaduan?"
                    description="Tindakan ini akan membatalkan dan menghapus laporan pengaduan warga secara permanen dari arsip pengurus."
                    confirmText="Hapus Laporan"
                    type="danger"
                />

            </div>
        </>
    );
}
