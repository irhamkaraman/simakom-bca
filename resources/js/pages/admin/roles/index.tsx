import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Shield, Edit, Users, BookOpen, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface RoleRecord {
    id: number;
    name: string;
    display_name: string;
    description: string | null;
    users_count?: number;
}

interface Props {
    roles: RoleRecord[];
}

export default function RoleManagement({ roles }: Props) {
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<RoleRecord | null>(null);

    // Form inputs
    const [displayName, setDisplayName] = useState('');
    const [description, setDescription] = useState('');

    const openEditModal = (role: RoleRecord) => {
        setEditingRole(role);
        setDisplayName(role.display_name);
        setDescription(role.description || '');
        setIsEditOpen(true);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!editingRole) return;

        if (!displayName) {
            toast.error('Nama tampilan role wajib diisi.');
            return;
        }

        router.put(`/admin/roles/${editingRole.id}`, {
            display_name: displayName,
            description: description,
        }, {
            onSuccess: () => {
                toast.success('Metadata peran berhasil diperbarui');
                setIsEditOpen(false);
            },
            onError: () => toast.error('Gagal memperbarui metadata peran')
        });
    };

    return (
        <>
            <Head title="Manajemen Tingkat Otoritas (Roles)" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
                        Manajemen Peran & Otoritas
                    </h1>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        Konfigurasi tingkat akses administratif (*roles*), deskripsi wewenang, dan pantau penyebaran akun pengguna aktif.
                    </p>
                </div>

                {/* Info Card */}
                <Card className="border-blue-100 bg-blue-50/20 shadow-xs dark:border-blue-900/20 dark:bg-blue-950/10">
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center text-md font-bold text-blue-800 dark:text-blue-400">
                            <BookOpen className="mr-2 size-4 text-blue-600 dark:text-blue-400" />
                            Matriks Otoritas Sistem
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-blue-700/80 dark:text-blue-300/80 leading-relaxed">
                        Tingkat akses login perumahan bersifat tetap (*fixed structural keys*) untuk menjaga integritas keamanan kernel Laravel. 
                        Administrator dapat merubah deskripsi operasional dan judul visual (*display names*) peran agar serasi dengan nomenklatur struktural RT/RW setempat.
                    </CardContent>
                </Card>

                {/* Roles Grid Cards */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {roles.map((role) => (
                        <Card key={role.id} className="relative overflow-hidden border-neutral-200/60 shadow-xs hover:shadow-md transition-shadow dark:border-neutral-800">
                            <CardHeader className="pb-3 flex flex-row items-start justify-between gap-4">
                                <div className="space-y-1">
                                    <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold font-mono">
                                        KEY: {role.name}
                                    </span>
                                    <CardTitle className="text-lg font-bold text-neutral-900 dark:text-neutral-50 flex items-center gap-1.5 pt-1">
                                        <Shield className="size-4.5 text-blue-600 dark:text-blue-400" />
                                        {role.display_name}
                                    </CardTitle>
                                </div>
                                <Button 
                                    variant="outline" 
                                    size="icon" 
                                    className="size-8"
                                    onClick={() => openEditModal(role)}
                                >
                                    <Edit className="size-3.5 text-neutral-500" />
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed min-h-[48px]">
                                    {role.description || 'Belum ada penjelasan deskripsi untuk peran ini.'}
                                </p>
                                
                                <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                                    <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 flex items-center gap-1.5">
                                        <Users className="size-3.5 text-neutral-400" />
                                        Anggota Aktif
                                    </span>
                                    <span className="font-bold text-sm text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-sm">
                                        {role.users_count || 0} Pengguna
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Edit Dialog Modal */}
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent className="sm:max-w-[440px]">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-extrabold flex items-center gap-2 text-neutral-900 dark:text-neutral-50">
                                <Shield className="size-5 text-indigo-500" />
                                Edit Peran: {editingRole?.display_name}
                            </DialogTitle>
                            <DialogDescription>
                                Sesuaikan nama tampilan visual dan catatan deskripsi struktural peran ini.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleFormSubmit} className="space-y-4 pt-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="display_name" className="text-xs font-semibold">Nama Tampilan Visual <span className="text-red-500">*</span></Label>
                                <Input 
                                    id="display_name" 
                                    value={displayName} 
                                    onChange={(e) => setDisplayName(e.target.value)} 
                                    placeholder="Contoh: Ketua Rukun Tetangga..."
                                    required 
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="description" className="text-xs font-semibold">Uraian / Deskripsi Otoritas</Label>
                                <textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Masukkan penjelasan tugas peran..."
                                    className="flex min-h-[80px] w-full rounded-md border border-neutral-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-neutral-400 focus-visible:outline-hidden dark:border-neutral-800"
                                />
                            </div>

                            <DialogFooter className="pt-2">
                                <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700 font-semibold flex items-center gap-1.5">
                                    <Check className="size-4" />
                                    Simpan Perubahan
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

            </div>
        </>
    );
}
