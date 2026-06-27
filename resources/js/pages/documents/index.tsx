import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { 
    Search, 
    Plus, 
    Edit, 
    Trash2, 
    Filter, 
    FolderOpen,
    FileText,
    Calendar,
    Users,
    Clipboard,
    FileDown,
    Lock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { toast } from 'sonner';
import { ConfirmModal } from '@/components/confirm-modal';

interface DocumentRecord {
    id: number;
    title: string;
    document_number: string | null;
    description: string | null;
    document_date: string;
    type: string;
    notulen_meeting_date: string | null;
    notulen_attendees: string | null;
    notulen_notes: string | null;
    file_path: string | null;
    author?: {
        name: string;
    } | null;
}

interface Props {
    documents: {
        data: DocumentRecord[];
        total: number;
        current_page: number;
        last_page: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    filters: {
        search?: string;
        type?: string;
    };
}

export default function DocumentsIndex({ documents, filters }: Props) {
    const { auth } = usePage().props;
    const userRole = (auth?.user?.role as string) || 'warga';

    const canManage = ['admin', 'sekretaris'].includes(userRole);

    const [search, setSearch] = useState(filters.search || '');
    const [activeTab, setActiveTab] = useState<'letters' | 'notulen'>('letters');

    // Form Dialog States
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingDocId, setEditingDocId] = useState<number | null>(null);

    // Form fields
    const [title, setTitle] = useState('');
    const [documentNumber, setDocumentNumber] = useState('');
    const [description, setDescription] = useState('');
    const [documentDate, setDocumentDate] = useState('');
    const [type, setType] = useState('surat_edaran');
    
    // Notulen fields
    const [notulenMeetingDate, setNotulenMeetingDate] = useState('');
    const [notulenAttendees, setNotulenAttendees] = useState('');
    const [notulenNotes, setNotulenNotes] = useState('');

    // Confirmation delete states
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [docToDelete, setDocToDelete] = useState<{ id: number; title: string } | null>(null);

    const handleFilter = (tabType?: string) => {
        const queryParams: any = { search };
        if (tabType) {
            queryParams.type = tabType === 'notulen' ? 'notulen_rapat' : '';
        } else if (activeTab === 'notulen') {
            queryParams.type = 'notulen_rapat';
        }
        router.get('/documents', queryParams, { preserveState: true });
    };

    const handleReset = () => {
        setSearch('');
        router.get('/documents');
    };

    const toggleTab = (tab: 'letters' | 'notulen') => {
        setActiveTab(tab);
        handleFilter(tab);
    };

    const openCreateModal = () => {
        setIsEditing(false);
        setEditingDocId(null);
        setTitle('');
        setDocumentNumber('');
        setDescription('');
        setDocumentDate(new Date().toISOString().split('T')[0]);
        setType(activeTab === 'notulen' ? 'notulen_rapat' : 'surat_edaran');
        setNotulenMeetingDate('');
        setNotulenAttendees('');
        setNotulenNotes('');
        setIsFormOpen(true);
    };

    const openEditModal = (doc: DocumentRecord) => {
        setIsEditing(true);
        setEditingDocId(doc.id);
        setTitle(doc.title);
        setDocumentNumber(doc.document_number || '');
        setDescription(doc.description || '');
        setDocumentDate(doc.document_date);
        setType(doc.type);
        setNotulenMeetingDate(doc.notulen_meeting_date ? doc.notulen_meeting_date.substring(0, 16) : '');
        setNotulenAttendees(doc.notulen_attendees || '');
        setNotulenNotes(doc.notulen_notes || '');
        setIsFormOpen(true);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!title || !documentDate || !type) {
            toast.error('Mohon lengkapi judul, tanggal, dan tipe arsip.');
            return;
        }

        if (type === 'notulen_rapat' && (!notulenAttendees || !notulenNotes)) {
            toast.error('Untuk Notulen Rapat, daftar hadir dan keputusan wajib diisi.');
            return;
        }

        const data = {
            title,
            document_number: documentNumber || null,
            description: description || null,
            document_date: documentDate,
            type,
            notulen_meeting_date: notulenMeetingDate ? notulenMeetingDate.replace('T', ' ') + ':00' : null,
            notulen_attendees: notulenAttendees || null,
            notulen_notes: notulenNotes || null,
        };

        if (isEditing && editingDocId) {
            router.put(`/documents/${editingDocId}`, data, {
                onSuccess: () => {
                    toast.success('Arsip dokumen berhasil diperbarui');
                    setIsFormOpen(false);
                },
                onError: (errors) => {
                    const msg = Object.values(errors)[0] || 'Gagal menyimpan perubahan';
                    toast.error(msg);
                }
            });
        } else {
            router.post('/documents', data, {
                onSuccess: () => {
                    toast.success('Arsip dokumen berhasil ditambahkan');
                    setIsFormOpen(false);
                },
                onError: (errors) => {
                    const msg = Object.values(errors)[0] || 'Gagal menyimpan dokumen';
                    toast.error(msg);
                }
            });
        }
    };

    const triggerDelete = (doc: DocumentRecord) => {
        setDocToDelete({ id: doc.id, title: doc.title });
        setConfirmDeleteOpen(true);
    };

    const executeDelete = () => {
        if (!docToDelete) return;

        router.delete(`/documents/${docToDelete.id}`, {
            onSuccess: () => {
                toast.success(`Arsip "${docToDelete.title}" berhasil dihapus`);
                setConfirmDeleteOpen(false);
                setDocToDelete(null);
            },
            onError: () => toast.error('Gagal menghapus dokumen')
        });
    };

    const getDocBadge = (t: string) => {
        switch (t) {
            case 'surat_edaran':
                return <Badge className="bg-blue-500/10 text-blue-600 border-blue-200">Surat Edaran</Badge>;
            case 'surat_masuk':
                return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200">Surat Masuk</Badge>;
            case 'surat_keluar':
                return <Badge className="bg-indigo-500/10 text-indigo-600 border-indigo-200">Surat Keluar</Badge>;
            case 'notulen_rapat':
                return <Badge className="bg-amber-500/10 text-amber-600 border-amber-200">Notulen Rapat</Badge>;
            default:
                return <Badge variant="outline">{t}</Badge>;
        }
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    return (
        <>
            <Head title="Manajemen Surat & Notulen Rapat" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
                            Arsip Surat & Notulen Rapat
                        </h1>
                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                            Kelola administrasi kepengurusan perumahan, surat masuk/keluar, surat edaran warga, dan risalah rapat warga RT.
                        </p>
                    </div>
                    {canManage && (
                        <div>
                            <Button 
                                onClick={openCreateModal}
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white shadow-md hover:from-blue-700 hover:to-indigo-700"
                            >
                                <Plus className="mr-2 size-4" />
                                {activeTab === 'notulen' ? 'Buat Notulen Rapat' : 'Arsipkan Surat Baru'}
                            </Button>
                        </div>
                    )}
                </div>

                {/* Tabs */}
                <div className="flex border-b border-neutral-200 dark:border-neutral-800">
                    <button
                        onClick={() => toggleTab('letters')}
                        className={`px-5 py-3 font-semibold text-sm border-b-2 transition-colors ${
                            activeTab === 'letters' 
                                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400' 
                                : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-300'
                        }`}
                    >
                        Surat Masuk, Keluar & Edaran
                    </button>
                    <button
                        onClick={() => toggleTab('notulen')}
                        className={`px-5 py-3 font-semibold text-sm border-b-2 transition-colors ${
                            activeTab === 'notulen' 
                                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400' 
                                : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-300'
                        }`}
                    >
                        Notulen Rapat Bulanan
                    </button>
                </div>

                {/* Filters */}
                <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800">
                    <CardContent className="pt-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                            <div className="relative flex-1">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
                                <Input
                                    placeholder="Cari judul arsip, nomor surat, atau kata kunci..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button onClick={() => handleFilter()} className="px-6">
                                    Cari
                                </Button>
                                <Button variant="outline" onClick={handleReset}>
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Content Render based on active Tab */}
                {activeTab === 'letters' ? (
                    /* LETTERS LIST */
                    <Card className="overflow-hidden border-neutral-200/60 shadow-sm dark:border-neutral-800">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-neutral-500 dark:text-neutral-400">
                                <thead className="bg-neutral-50 text-xs uppercase text-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-300">
                                    <tr>
                                        <th className="px-6 py-4 font-bold">Judul Arsip Surat</th>
                                        <th className="px-6 py-4 font-bold">Nomor Surat</th>
                                        <th className="px-6 py-4 font-bold">Tanggal Surat</th>
                                        <th className="px-6 py-4 font-bold">Jenis Surat</th>
                                        <th className="px-6 py-4 font-bold">Diarsipkan Oleh</th>
                                        {canManage && <th className="px-6 py-4 font-bold text-center">Aksi</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                    {documents.data.filter(d => d.type !== 'notulen_rapat').length > 0 ? (
                                        documents.data.filter(d => d.type !== 'notulen_rapat').map((d) => (
                                            <tr key={d.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/20">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-start gap-3">
                                                        <div className="flex size-9 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 shrink-0">
                                                            <FolderOpen className="size-4" />
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm">
                                                                {d.title}
                                                            </div>
                                                            {d.description && (
                                                                <div className="text-xs text-neutral-400 mt-0.5 line-clamp-1">
                                                                    {d.description}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-mono text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                                                    {d.document_number || '-'}
                                                </td>
                                                <td className="px-6 py-4 text-xs font-medium">
                                                    {formatDate(d.document_date)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {getDocBadge(d.type)}
                                                </td>
                                                <td className="px-6 py-4 text-xs">
                                                    {d.author ? d.author.name : 'Sistem'}
                                                </td>
                                                {canManage && (
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <Button 
                                                                variant="outline" 
                                                                size="icon" 
                                                                className="size-8"
                                                                onClick={() => openEditModal(d)}
                                                            >
                                                                <Edit className="size-3.5 text-neutral-600" />
                                                            </Button>
                                                            <Button 
                                                                variant="outline" 
                                                                size="icon" 
                                                                className="size-8 hover:bg-red-50"
                                                                onClick={() => triggerDelete(d)}
                                                            >
                                                                <Trash2 className="size-3.5 text-red-600" />
                                                            </Button>
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={canManage ? 6 : 5} className="px-6 py-12 text-center text-neutral-400">
                                                Tidak ada arsip surat ditemukan.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                ) : (
                    /* NOTULEN / MEETING MINUTES CARDS */
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        {documents.data.filter(d => d.type === 'notulen_rapat').length > 0 ? (
                            documents.data.filter(d => d.type === 'notulen_rapat').map((d) => (
                                <Card key={d.id} className="relative overflow-hidden border-neutral-200/60 shadow-xs dark:border-neutral-800 flex flex-col justify-between">
                                    <div>
                                        <CardHeader className="pb-3 border-b border-neutral-100 dark:border-neutral-800/60 flex flex-row items-start justify-between gap-4">
                                            <div className="space-y-1">
                                                <span className="text-[10px] uppercase font-extrabold tracking-wider text-amber-600 dark:text-amber-400 font-mono">
                                                    NO: {d.document_number || 'TIDAK ADA'}
                                                </span>
                                                <CardTitle className="text-base font-bold text-neutral-900 dark:text-neutral-50 pt-1 leading-snug">
                                                    {d.title}
                                                </CardTitle>
                                            </div>
                                            {canManage && (
                                                <div className="flex gap-1">
                                                    <Button variant="ghost" size="icon" className="size-8" onClick={() => openEditModal(d)}>
                                                        <Edit className="size-3.5 text-neutral-500" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="size-8 hover:bg-red-50" onClick={() => triggerDelete(d)}>
                                                        <Trash2 className="size-3.5 text-red-500" />
                                                    </Button>
                                                </div>
                                            )}
                                        </CardHeader>
                                        <CardContent className="pt-4 space-y-4">
                                            {/* Date / Time */}
                                            <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                                                <Calendar className="size-4 text-blue-500" />
                                                <span>Waktu Rapat: <strong>{d.notulen_meeting_date ? new Date(d.notulen_meeting_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : formatDate(d.document_date)} WIB</strong></span>
                                            </div>

                                            {/* Attendees */}
                                            <div className="flex items-start gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                                                <Users className="size-4 text-indigo-500 shrink-0 mt-0.5" />
                                                <div className="leading-relaxed">
                                                    Daftar Hadir: <span className="font-semibold text-neutral-800 dark:text-neutral-200">{d.notulen_attendees || '-'}</span>
                                                </div>
                                            </div>

                                            {/* Decisions */}
                                            <div className="space-y-1.5 pt-3 border-t border-neutral-100 dark:border-neutral-800/60">
                                                <div className="text-xs font-bold text-neutral-900 dark:text-white uppercase flex items-center gap-1">
                                                    <Clipboard className="size-3.5 text-amber-500" />
                                                    Hasil Keputusan Rapat:
                                                </div>
                                                <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed whitespace-pre-line bg-neutral-50 dark:bg-neutral-900/30 p-2.5 rounded-sm border border-neutral-100 dark:border-neutral-800/40">
                                                    {d.notulen_notes || 'Belum diisikan.'}
                                                </p>
                                            </div>
                                        </CardContent>
                                    </div>
                                    <div className="px-6 py-3 border-t border-neutral-50 dark:border-neutral-800 bg-neutral-50/30 dark:bg-neutral-900/20 text-[10px] text-neutral-400 flex justify-between items-center">
                                        <span>Diarsipkan: {d.author ? d.author.name : 'Sistem'}</span>
                                        <span>Tanggal Arsip: {formatDate(d.document_date)}</span>
                                    </div>
                                </Card>
                            ))
                        ) : (
                            <div className="col-span-2 py-12 text-center text-neutral-400">
                                Tidak ada notulen rapat diarsipkan.
                            </div>
                        )}
                    </div>
                )}

                {/* Form Dialog Modal */}
                <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                    <DialogContent className="sm:max-w-[500px] overflow-y-auto max-h-[90vh]">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-extrabold flex items-center gap-2 text-neutral-900 dark:text-neutral-50">
                                <FolderOpen className="size-5 text-indigo-500" />
                                {isEditing ? 'Ubah Arsip Administrasi' : 'Tambah Arsip Administrasi Baru'}
                            </DialogTitle>
                            <DialogDescription>
                                Masukkan rincian dokumen pengurus RT, circulars warga, atau risalah meeting di bawah.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleFormSubmit} className="space-y-4 pt-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="title" className="text-xs font-semibold">Judul Dokumen / Nama Rapat <span className="text-red-500">*</span></Label>
                                <Input 
                                    id="title" 
                                    value={title} 
                                    onChange={(e) => setTitle(e.target.value)} 
                                    placeholder="Contoh: Rapat Evaluasi Keamanan..."
                                    required 
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="doc_number" className="text-xs font-semibold">Nomor Surat / Dokumen</Label>
                                    <Input 
                                        id="doc_number" 
                                        value={documentNumber} 
                                        onChange={(e) => setDocumentNumber(e.target.value)} 
                                        placeholder="Contoh: 01/SE-RT/V/2026..." 
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="doc_date" className="text-xs font-semibold">Tanggal Arsip <span className="text-red-500">*</span></Label>
                                    <Input 
                                        id="doc_date" 
                                        type="date"
                                        value={documentDate} 
                                        onChange={(e) => setDocumentDate(e.target.value)} 
                                        required 
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div className="col-span-3 space-y-1.5">
                                    <Label htmlFor="type" className="text-xs font-semibold">Tipe / Kategori Dokumen <span className="text-red-500">*</span></Label>
                                    <SearchableSelect
                                        options={[
                                            { value: 'surat_edaran', label: 'Surat Edaran Warga' },
                                            { value: 'surat_masuk', label: 'Surat Masuk' },
                                            { value: 'surat_keluar', label: 'Surat Keluar' },
                                            { value: 'notulen_rapat', label: 'Notulen Rapat Bulanan' },
                                        ]}
                                        value={type}
                                        onChange={(val) => setType(val)}
                                        placeholder="Pilih tipe dokumen..."
                                        searchPlaceholder="Cari tipe..."
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="description" className="text-xs font-semibold">Uraian / Deskripsi Singkat</Label>
                                <textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Masukkan penjelasan ringkas isi dokumen..."
                                    className="flex min-h-[60px] w-full rounded-md border border-neutral-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-neutral-400 focus-visible:outline-hidden dark:border-neutral-800"
                                />
                            </div>

                            {/* EXTRAS FOR NOTULEN RAPAT */}
                            {type === 'notulen_rapat' && (
                                <div className="space-y-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/60">
                                    <div className="text-xs font-bold text-amber-600 uppercase">Input Risalah Rapat Rukun Tetangga</div>
                                    
                                    <div className="space-y-1.5">
                                        <Label htmlFor="meeting_date" className="text-xs font-semibold">Waktu / Jam Pelaksanaan <span className="text-red-500">*</span></Label>
                                        <Input 
                                            id="meeting_date" 
                                            type="datetime-local"
                                            value={notulenMeetingDate} 
                                            onChange={(e) => setNotulenMeetingDate(e.target.value)} 
                                            required={type === 'notulen_rapat'}
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="attendees" className="text-xs font-semibold">Daftar Hadir (Pisahkan dengan koma) <span className="text-red-500">*</span></Label>
                                        <textarea
                                            id="attendees"
                                            value={notulenAttendees}
                                            onChange={(e) => setNotulenAttendees(e.target.value)}
                                            placeholder="Contoh: Bpk Budi, Ibu Aminah, Joko Susilo..."
                                            className="flex min-h-[50px] w-full rounded-md border border-neutral-200 bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-hidden dark:border-neutral-800"
                                            required={type === 'notulen_rapat'}
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="meeting_notes" className="text-xs font-semibold">Hasil Keputusan Rapat <span className="text-red-500">*</span></Label>
                                        <textarea
                                            id="meeting_notes"
                                            value={notulenNotes}
                                            onChange={(e) => setNotulenNotes(e.target.value)}
                                            placeholder="Tuliskan butir-butir keputusan rapat..."
                                            className="flex min-h-[100px] w-full rounded-md border border-neutral-200 bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-hidden dark:border-neutral-800"
                                            required={type === 'notulen_rapat'}
                                        />
                                    </div>
                                </div>
                            )}

                            <DialogFooter className="pt-2">
                                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700 font-semibold">
                                    {isEditing ? 'Simpan Perubahan' : 'Arsipkan Dokumen'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Confirm Delete Dialog */}
                <ConfirmModal
                    isOpen={confirmDeleteOpen}
                    onClose={() => setConfirmDeleteOpen(false)}
                    onConfirm={executeDelete}
                    title="Hapus Arsip Dokumen?"
                    description={`Apakah Anda yakin ingin menghapus arsip "${docToDelete?.title}" secara permanen? Data yang telah dihapus tidak dapat dipulihkan.`}
                    confirmText="Hapus Dokumen"
                    type="danger"
                />

            </div>
        </>
    );
}
