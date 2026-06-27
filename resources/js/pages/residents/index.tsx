import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Search,
    Plus,
    Edit,
    Trash2,
    Filter,
    User,
    Home,
    Phone,
    UserCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ConfirmModal } from '@/components/confirm-modal';
import { toast } from 'sonner';

interface Resident {
    id: number;
    name: string;
    nik: string;
    phone: string | null;
    status: string;
    is_head_of_family: boolean;
    family_card_number: string;
    gender: string;
    property?: {
        id: number;
        block: string;
        number: string;
        status: string;
    } | null;
    user?: {
        id: number;
        email: string;
        username: string;
        role: string;
    } | null;
}

interface Props {
    residents: {
        data: Resident[];
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
        links: Array<{ url: string | null; label: string; active: boolean }>;
        total: number;
    };
    filters: {
        search?: string;
        block?: string;
        status?: string;
    };
    blocks: string[];
}

export default function ResidentsIndex({ residents, filters, blocks }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [block, setBlock] = useState(filters.block || '');
    const [status, setStatus] = useState(filters.status || '');

    // Confirm Modal States
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [residentToDelete, setResidentToDelete] = useState<{ id: number; name: string } | null>(null);

    const handleFilter = () => {
        router.get('/residents', { search, block, status }, { preserveState: true });
    };

    const handleReset = () => {
        setSearch('');
        setBlock('');
        setStatus('');
        router.get('/residents');
    };

    const triggerDelete = (id: number, name: string) => {
        setResidentToDelete({ id, name });
        setConfirmDeleteOpen(true);
    };

    const executeDelete = () => {
        if (!residentToDelete) return;

        router.delete(`/residents/${residentToDelete.id}`, {
            onSuccess: () => {
                toast.success(`Data warga ${residentToDelete.name} berhasil dihapus`);
                setConfirmDeleteOpen(false);
                setResidentToDelete(null);
            },
            onError: () => toast.error('Gagal menghapus data warga')
        });
    };

    return (
        <>
            <Head title="Manajemen Warga & Properti" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6">

                {/* Header with Title and Create Button */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
                            Manajemen Warga & Properti
                        </h1>
                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                            Kelola profil warga perumahan, pemetaan unit properti, dan akun kredensial portal SIMAKOM.
                        </p>
                    </div>
                    <div>
                        <Button asChild className="bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white shadow-md hover:from-blue-700 hover:to-indigo-700">
                            <Link href="/residents/create">
                                <Plus className="mr-2 size-4" />
                                Registrasi Warga Baru
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Filter Card */}
                <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800">
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center text-lg font-bold text-neutral-800 dark:text-neutral-100">
                            <Filter className="mr-2 size-4 text-blue-600 dark:text-blue-400" />
                            Penyaringan Data
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                            <div className="relative">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
                                <Input
                                    placeholder="Cari nama, NIK, atau KK..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                            <div>
                                <SearchableSelect
                                    options={[
                                        { value: '', label: 'Semua Blok' },
                                        ...blocks.map((b) => ({ value: b, label: `Blok ${b}` })),
                                    ]}
                                    value={block}
                                    onChange={(val) => setBlock(val)}
                                    placeholder="Semua Blok"
                                    searchPlaceholder="Cari blok..."
                                />
                            </div>
                            <div>
                                <SearchableSelect
                                    options={[
                                        { value: '', label: 'Semua Status Warga' },
                                        { value: 'aktif', label: 'Aktif (Tinggal)' },
                                        { value: 'pindah', label: 'Pindah' },
                                        { value: 'meninggal', label: 'Meninggal' },
                                    ]}
                                    value={status}
                                    onChange={(val) => setStatus(val)}
                                    placeholder="Semua Status Warga"
                                    searchPlaceholder="Cari status..."
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button onClick={handleFilter} className="flex-1">
                                    Terapkan Filter
                                </Button>
                                <Button variant="outline" onClick={handleReset}>
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Table Data */}
                <Card className="overflow-hidden border-neutral-200/60 shadow-sm dark:border-neutral-800">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-neutral-500 dark:text-neutral-400">
                            <thead className="bg-neutral-50 text-xs uppercase text-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-300">
                                <tr>
                                    <th className="px-6 py-4 font-bold">Warga</th>
                                    <th className="px-6 py-4 font-bold">Identitas (NIK/KK)</th>
                                    <th className="px-6 py-4 font-bold">Unit Rumah</th>
                                    <th className="px-6 py-4 font-bold">Kontak</th>
                                    <th className="px-6 py-4 font-bold">Akun Portal</th>
                                    <th className="px-6 py-4 font-bold text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                {residents.data.length > 0 ? (
                                    residents.data.map((resident) => (
                                        <tr key={resident.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/20">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-9 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
                                                        <User className="size-4" />
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                                                            {resident.name}
                                                            {resident.is_head_of_family && (
                                                                <Badge className="bg-blue-500 text-[10px] text-white px-1.5 py-0">KK</Badge>
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-neutral-400">
                                                            {resident.gender === 'laki-laki' ? 'Laki-laki' : 'Perempuan'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-neutral-800 dark:text-neutral-200 font-medium">
                                                    NIK: {resident.nik}
                                                </div>
                                                <div className="text-xs text-neutral-400">
                                                    KK: {resident.family_card_number}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {resident.property ? (
                                                    <div className="flex items-center gap-1.5 text-neutral-800 dark:text-neutral-200">
                                                        <Home className="size-3.5 text-indigo-500" />
                                                        <span className="font-semibold">Blok {resident.property.block} - {resident.property.number}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-neutral-400">Belum dipetakan</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1.5 text-xs">
                                                    <Phone className="size-3 text-neutral-400" />
                                                    <span>{resident.phone || '-'}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {resident.user ? (
                                                    <div className="flex flex-col gap-0.5">
                                                        <div className="flex items-center gap-1">
                                                            <UserCheck className="size-3.5 text-green-500" />
                                                            <span className="font-medium text-xs text-green-600 dark:text-green-400 capitalize">{resident.user.role}</span>
                                                        </div>
                                                        <span className="text-[10px] text-neutral-400">@{resident.user.username}</span>
                                                    </div>
                                                ) : (
                                                    <Badge variant="outline" className="text-neutral-400 border-neutral-200 bg-neutral-50 dark:bg-neutral-900">
                                                        No Access
                                                    </Badge>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Button variant="outline" size="icon" className="size-8" asChild>
                                                        <Link href={`/residents/${resident.id}/edit`}>
                                                            <Edit className="size-3.5 text-neutral-600 dark:text-neutral-400" />
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-8 hover:bg-red-50 dark:hover:bg-red-950/20"
                                                        onClick={() => triggerDelete(resident.id, resident.name)}
                                                    >
                                                        <Trash2 className="size-3.5 text-red-600 dark:text-red-400" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-neutral-400">
                                            Tidak ada data warga ditemukan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {residents.total > 10 && (
                        <div className="flex items-center justify-between border-t border-neutral-200 px-6 py-4 dark:border-neutral-800">
                            <span className="text-xs text-neutral-500">
                                Menampilkan {residents.data.length} dari {residents.total} warga
                            </span>
                            <div className="flex items-center gap-2">
                                {residents.links.map((link, idx) => {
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
                </Card>

                <ConfirmModal
                    isOpen={confirmDeleteOpen}
                    onClose={() => setConfirmDeleteOpen(false)}
                    onConfirm={executeDelete}
                    title="Hapus Data Warga?"
                    description={`Tindakan ini akan menghapus data warga ${residentToDelete?.name} secara permanen dari sistem SIMAKOM. Seluruh histori iuran dan akun portal yang terhubung juga akan dihapus.`}
                    confirmText="Hapus Warga"
                    type="danger"
                />
            </div>
        </>
    );
}
