import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { 
    Search, 
    Plus, 
    Edit, 
    Trash2, 
    Filter, 
    Home, 
    Phone, 
    User,
    Zap,
    Droplet,
    Maximize2,
    BookOpen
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

interface Property {
    id: number;
    block: string;
    number: string;
    status: string;
    owner_name: string | null;
    owner_phone: string | null;
    electricity_meter: string | null;
    water_meter: string | null;
    surface_area: number | null;
    building_area: number | null;
    notes: string | null;
}

interface Props {
    properties: {
        data: Property[];
        total: number;
        current_page: number;
        last_page: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    blocks: string[];
    filters: {
        search?: string;
        block?: string;
        status?: string;
    };
}

export default function PropertiesIndex({ properties, blocks, filters }: Props) {
    const { auth } = usePage().props;
    const userRole = (auth?.user?.role as string) || 'warga';
    const isAdmin = userRole === 'admin';

    const [search, setSearch] = useState(filters.search || '');
    const [block, setBlock] = useState(filters.block || '');
    const [status, setStatus] = useState(filters.status || '');

    // Form States
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingPropertyId, setEditingPropertyId] = useState<number | null>(null);

    // Form Fields
    const [formBlock, setFormBlock] = useState('');
    const [formNumber, setFormNumber] = useState('');
    const [formStatus, setFormStatus] = useState('occupied');
    const [ownerName, setOwnerName] = useState('');
    const [ownerPhone, setOwnerPhone] = useState('');
    const [electricityMeter, setElectricityMeter] = useState('');
    const [waterMeter, setWaterMeter] = useState('');
    const [surfaceArea, setSurfaceArea] = useState('');
    const [buildingArea, setBuildingArea] = useState('');
    const [notes, setNotes] = useState('');

    // Confirmation Modal States
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [propertyToDelete, setPropertyToDelete] = useState<{ id: number; block: string; number: string } | null>(null);

    const handleFilter = () => {
        router.get('/properties', { search, block, status }, { preserveState: true });
    };

    const handleReset = () => {
        setSearch('');
        setBlock('');
        setStatus('');
        router.get('/properties');
    };

    const openCreateModal = () => {
        setIsEditing(false);
        setEditingPropertyId(null);
        setFormBlock('');
        setFormNumber('');
        setFormStatus('occupied');
        setOwnerName('');
        setOwnerPhone('');
        setElectricityMeter('');
        setWaterMeter('');
        setSurfaceArea('');
        setBuildingArea('');
        setNotes('');
        setIsFormOpen(true);
    };

    const openEditModal = (p: Property) => {
        setIsEditing(true);
        setEditingPropertyId(p.id);
        setFormBlock(p.block);
        setFormNumber(p.number);
        setFormStatus(p.status);
        setOwnerName(p.owner_name || '');
        setOwnerPhone(p.owner_phone || '');
        setElectricityMeter(p.electricity_meter || '');
        setWaterMeter(p.water_meter || '');
        setSurfaceArea(p.surface_area ? p.surface_area.toString() : '');
        setBuildingArea(p.building_area ? p.building_area.toString() : '');
        setNotes(p.notes || '');
        setIsFormOpen(true);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formBlock || !formNumber) {
            toast.error('Block dan Nomor rumah wajib diisi.');
            return;
        }

        const data = {
            block: formBlock,
            number: formNumber,
            status: formStatus,
            owner_name: ownerName || null,
            owner_phone: ownerPhone || null,
            electricity_meter: electricityMeter || null,
            water_meter: waterMeter || null,
            surface_area: surfaceArea ? parseInt(surfaceArea) : null,
            building_area: buildingArea ? parseInt(buildingArea) : null,
            notes: notes || null,
        };

        if (isEditing && editingPropertyId) {
            router.put(`/properties/${editingPropertyId}`, data, {
                onSuccess: () => {
                    toast.success('Data master unit properti berhasil diperbarui');
                    setIsFormOpen(false);
                },
                onError: (errors) => {
                    const msg = Object.values(errors)[0] || 'Gagal menyimpan perubahan';
                    toast.error(msg);
                }
            });
        } else {
            router.post('/properties', data, {
                onSuccess: () => {
                    toast.success('Unit properti baru berhasil ditambahkan');
                    setIsFormOpen(false);
                },
                onError: (errors) => {
                    const msg = Object.values(errors)[0] || 'Gagal menambahkan unit';
                    toast.error(msg);
                }
            });
        }
    };

    const triggerDelete = (p: Property) => {
        setPropertyToDelete({ id: p.id, block: p.block, number: p.number });
        setConfirmDeleteOpen(true);
    };

    const executeDelete = () => {
        if (!propertyToDelete) return;

        router.delete(`/properties/${propertyToDelete.id}`, {
            onSuccess: () => {
                toast.success(`Unit Blok ${propertyToDelete.block}-${propertyToDelete.number} berhasil dihapus`);
                setConfirmDeleteOpen(false);
                setPropertyToDelete(null);
            },
            onError: () => toast.error('Gagal menghapus unit properti')
        });
    };

    const getStatusBadge = (s: string) => {
        switch (s) {
            case 'occupied':
                return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/15 border-green-200">Terisi (Own)</Badge>;
            case 'rent':
                return <Badge className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/15 border-amber-200">Kontrak (Rent)</Badge>;
            case 'empty':
                return <Badge className="bg-red-500/10 text-red-600 hover:bg-red-500/15 border-red-200">Kosong (Empty)</Badge>;
            default:
                return <Badge variant="outline">{s}</Badge>;
        }
    };

    return (
        <>
            <Head title="Manajemen Master Properti & Unit" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
                            Data Master Unit Properti
                        </h1>
                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                            Kelola pemetaan unit rumah di perumahan Bumi Citra Alam, catatan spesifikasi unit, meteran utilitas, dan info kontak pemilik.
                        </p>
                    </div>
                    {isAdmin && (
                        <div>
                            <Button 
                                onClick={openCreateModal}
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white shadow-md hover:from-blue-700 hover:to-indigo-700"
                            >
                                <Plus className="mr-2 size-4" />
                                Tambah Properti Baru
                            </Button>
                        </div>
                    )}
                </div>

                {/* Filters */}
                <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800">
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center text-lg font-bold text-neutral-800 dark:text-neutral-100">
                            <Filter className="mr-2 size-4 text-blue-600 dark:text-blue-400" />
                            Pencarian & Penyaringan
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                            <div className="relative">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
                                <Input
                                    placeholder="Cari blok, nomor, pemilik..."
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
                                        { value: '', label: 'Semua Status Properti' },
                                        { value: 'occupied', label: 'Terisi (Ditempati)' },
                                        { value: 'rent', label: 'Kontrak (Disewakan)' },
                                        { value: 'empty', label: 'Kosong' },
                                    ]}
                                    value={status}
                                    onChange={(val) => setStatus(val)}
                                    placeholder="Semua Status Properti"
                                    searchPlaceholder="Cari status..."
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button onClick={handleFilter} className="flex-1">
                                    Cari
                                </Button>
                                <Button variant="outline" onClick={handleReset}>
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Table list */}
                <Card className="overflow-hidden border-neutral-200/60 shadow-sm dark:border-neutral-800">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-neutral-500 dark:text-neutral-400">
                            <thead className="bg-neutral-50 text-xs uppercase text-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-300">
                                <tr>
                                    <th className="px-6 py-4 font-bold">Unit Rumah</th>
                                    <th className="px-6 py-4 font-bold">Status Okupansi</th>
                                    <th className="px-6 py-4 font-bold">Pemilik / Kontak</th>
                                    <th className="px-6 py-4 font-bold">Meteran Utilitas</th>
                                    <th className="px-6 py-4 font-bold">Luas Properti</th>
                                    {isAdmin && <th className="px-6 py-4 font-bold text-center">Aksi</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                {properties.data.length > 0 ? (
                                    properties.data.map((p) => (
                                        <tr key={p.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/20">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-9 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
                                                        <Home className="size-4" />
                                                    </div>
                                                    <div>
                                                        <div className="font-extrabold text-neutral-900 dark:text-neutral-50 text-base">
                                                            Blok {p.block} - {p.number}
                                                        </div>
                                                        {p.notes && (
                                                            <div className="text-[10px] text-neutral-400 max-w-[200px] truncate">
                                                                {p.notes}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {getStatusBadge(p.status)}
                                            </td>
                                            <td className="px-6 py-4">
                                                {p.owner_name ? (
                                                    <div>
                                                        <div className="font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1">
                                                            <User className="size-3 text-neutral-400" />
                                                            {p.owner_name}
                                                        </div>
                                                        {p.owner_phone && (
                                                            <div className="text-xs text-neutral-400 flex items-center gap-1">
                                                                <Phone className="size-2.5" />
                                                                {p.owner_phone}
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-neutral-400 italic">Belum terdata</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col gap-0.5 text-xs">
                                                    {p.electricity_meter && (
                                                        <div className="flex items-center gap-1 text-neutral-700 dark:text-neutral-300">
                                                            <Zap className="size-3 text-amber-500" />
                                                            <span>Listrik: <span className="font-mono font-bold">{p.electricity_meter}</span></span>
                                                        </div>
                                                    )}
                                                    {p.water_meter && (
                                                        <div className="flex items-center gap-1 text-neutral-700 dark:text-neutral-300">
                                                            <Droplet className="size-3 text-blue-500" />
                                                            <span>Air PAM: <span className="font-mono font-bold">{p.water_meter}</span></span>
                                                        </div>
                                                    )}
                                                    {!p.electricity_meter && !p.water_meter && (
                                                        <span className="text-xs text-neutral-400">-</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {p.surface_area || p.building_area ? (
                                                    <div className="flex items-center gap-1.5 text-xs text-neutral-700 dark:text-neutral-300">
                                                        <Maximize2 className="size-3.5 text-neutral-400" />
                                                        <span>
                                                            L. Tanah: <strong className="text-neutral-900 dark:text-white">{p.surface_area || '-'}m²</strong> | 
                                                            Bangunan: <strong className="text-neutral-900 dark:text-white">{p.building_area || '-'}m²</strong>
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-neutral-400">-</span>
                                                )}
                                            </td>
                                            {isAdmin && (
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <Button 
                                                            variant="outline" 
                                                            size="icon" 
                                                            className="size-8"
                                                            onClick={() => openEditModal(p)}
                                                        >
                                                            <Edit className="size-3.5 text-neutral-600 dark:text-neutral-400" />
                                                        </Button>
                                                        <Button 
                                                            variant="outline" 
                                                            size="icon" 
                                                            className="size-8 hover:bg-red-50 dark:hover:bg-red-950/20"
                                                            onClick={() => triggerDelete(p)}
                                                        >
                                                            <Trash2 className="size-3.5 text-red-600 dark:text-red-400" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={isAdmin ? 6 : 5} className="px-6 py-12 text-center text-neutral-400">
                                            Tidak ada data unit properti ditemukan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {properties.total > 10 && (
                        <div className="flex items-center justify-between border-t border-neutral-200 px-6 py-4 dark:border-neutral-800">
                            <span className="text-xs text-neutral-500">
                                Menampilkan {properties.data.length} dari {properties.total} unit properti
                            </span>
                            <div className="flex items-center gap-2">
                                {properties.links.map((link, idx) => {
                                    if (link.url === null) return null;
                                    return (
                                        <Button
                                            key={idx}
                                            variant={link.active ? 'default' : 'outline'}
                                            size="sm"
                                            asChild
                                            className="h-8"
                                        >
                                            <a 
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

                {/* Form Dialog Modal */}
                <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                    <DialogContent className="sm:max-w-[520px]">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-extrabold flex items-center gap-2 text-neutral-900 dark:text-neutral-50">
                                <Home className="size-5 text-blue-500" />
                                {isEditing ? 'Ubah Data Master Properti' : 'Tambah Master Properti Baru'}
                            </DialogTitle>
                            <DialogDescription>
                                Masukkan koordinat unit perumahan, spesifikasi teknis bangunan, dan data meteran utilitas pendukung.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleFormSubmit} className="space-y-4 pt-2">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="block" className="text-xs font-semibold">Nama Blok <span className="text-red-500">*</span></Label>
                                    <Input 
                                        id="block" 
                                        value={formBlock} 
                                        onChange={(e) => setFormBlock(e.target.value)} 
                                        placeholder="Contoh: A, B, C..."
                                        maxLength={5}
                                        required 
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="number" className="text-xs font-semibold">Nomor Unit <span className="text-red-500">*</span></Label>
                                    <Input 
                                        id="number" 
                                        value={formNumber} 
                                        onChange={(e) => setFormNumber(e.target.value)} 
                                        placeholder="Contoh: 01, 02..."
                                        maxLength={10}
                                        required 
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div className="col-span-2 space-y-1.5">
                                    <Label htmlFor="owner_name" className="text-xs font-semibold">Nama Pemilik Rumah</Label>
                                    <Input 
                                        id="owner_name" 
                                        value={ownerName} 
                                        onChange={(e) => setOwnerName(e.target.value)} 
                                        placeholder="Masukkan nama lengkap..." 
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="formStatus" className="text-xs font-semibold">Status Okupansi <span className="text-red-500">*</span></Label>
                                    <SearchableSelect
                                        options={[
                                            { value: 'occupied', label: 'Terisi (Ditempati)' },
                                            { value: 'rent', label: 'Kontrak (Disewakan)' },
                                            { value: 'empty', label: 'Kosong' },
                                        ]}
                                        value={formStatus}
                                        onChange={(val) => setFormStatus(val)}
                                        placeholder="Pilih status..."
                                        searchPlaceholder="Cari..."
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="owner_phone" className="text-xs font-semibold">No. Telepon / WA Pemilik</Label>
                                    <Input 
                                        id="owner_phone" 
                                        value={ownerPhone} 
                                        onChange={(e) => setOwnerPhone(e.target.value)} 
                                        placeholder="081xxxxxxxxxx" 
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="surface_area" className="text-xs font-semibold">L. Tanah (m²)</Label>
                                        <Input 
                                            id="surface_area" 
                                            type="number"
                                            value={surfaceArea} 
                                            onChange={(e) => setSurfaceArea(e.target.value)} 
                                            placeholder="120" 
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="building_area" className="text-xs font-semibold">L. Bangunan (m²)</Label>
                                        <Input 
                                            id="building_area" 
                                            type="number"
                                            value={buildingArea} 
                                            onChange={(e) => setBuildingArea(e.target.value)} 
                                            placeholder="80" 
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="electricity_meter" className="text-xs font-semibold">ID Pelanggan Listrik (PLN)</Label>
                                    <div className="relative">
                                        <Zap className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
                                        <Input 
                                            id="electricity_meter" 
                                            value={electricityMeter} 
                                            onChange={(e) => setElectricityMeter(e.target.value)} 
                                            placeholder="ID PLN..."
                                            className="pl-9"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="water_meter" className="text-xs font-semibold">No. Pelanggan Air (PAM)</Label>
                                    <div className="relative">
                                        <Droplet className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
                                        <Input 
                                            id="water_meter" 
                                            value={waterMeter} 
                                            onChange={(e) => setWaterMeter(e.target.value)} 
                                            placeholder="ID Air PAM..."
                                            className="pl-9"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="notes" className="text-xs font-semibold">Catatan Tambahan Unit</Label>
                                <textarea
                                    id="notes"
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Catatan seperti warna cat, kondisi atap, dll..."
                                    className="flex min-h-[60px] w-full rounded-md border border-neutral-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-neutral-400 focus-visible:outline-hidden dark:border-neutral-800"
                                />
                            </div>

                            <DialogFooter className="pt-2">
                                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700 font-semibold">
                                    {isEditing ? 'Simpan Perubahan' : 'Tambah Unit'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Confirm Delete Modal */}
                <ConfirmModal
                    isOpen={confirmDeleteOpen}
                    onClose={() => setConfirmDeleteOpen(false)}
                    onConfirm={executeDelete}
                    title="Hapus Unit Properti?"
                    description={`Tindakan ini akan menghapus data master properti Blok ${propertyToDelete?.block}-${propertyToDelete?.number} secara permanen. Hubungan data kependudukan warga di unit ini akan diputus.`}
                    confirmText="Hapus Properti"
                    type="danger"
                />

            </div>
        </>
    );
}
