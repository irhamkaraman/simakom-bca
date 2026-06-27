import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { 
    Search, 
    Plus, 
    Edit, 
    Trash2, 
    Filter, 
    User, 
    Key, 
    Mail, 
    Shield, 
    UserCheck,
    UserX,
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

interface UserRecord {
    id: number;
    name: string;
    email: string;
    username: string;
    role: string;
    created_at: string;
}

interface RoleRecord {
    id: number;
    name: string;
    display_name: string;
    description: string | null;
}

interface Props {
    users: {
        data: UserRecord[];
        total: number;
        current_page: number;
        last_page: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    roles: RoleRecord[];
    filters: {
        search?: string;
        role?: string;
    };
}

export default function UserManagement({ users, roles, filters }: Props) {
    const { auth } = usePage().props;
    const currentUserId = auth?.user?.id;

    const [search, setSearch] = useState(filters.search || '');
    const [roleFilter, setRoleFilter] = useState(filters.role || '');

    // Form Dialog States
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingUserId, setEditingUserId] = useState<number | null>(null);

    // Form inputs
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('warga');

    // Confirm Modal States
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<{ id: number; name: string } | null>(null);
    
    const [confirmEditOpen, setConfirmEditOpen] = useState(false);
    const [userToEdit, setUserToEdit] = useState<UserRecord | null>(null);

    const handleFilter = () => {
        router.get('/admin/users', { search, role: roleFilter }, { preserveState: true });
    };

    const handleReset = () => {
        setSearch('');
        setRoleFilter('');
        router.get('/admin/users');
    };

    const openCreateModal = () => {
        setIsEditing(false);
        setEditingUserId(null);
        setName('');
        setEmail('');
        setUsername('');
        setPassword('');
        setRole('warga');
        setIsFormOpen(true);
    };

    const openEditModal = (user: UserRecord) => {
        setIsEditing(true);
        setEditingUserId(user.id);
        setName(user.name);
        setEmail(user.email);
        setUsername(user.username);
        setPassword(''); // keep blank unless resetting
        setRole(user.role);
        setIsFormOpen(true);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name || !email || !username || (!isEditing && !password)) {
            toast.error('Mohon lengkapi seluruh field wajib.');
            return;
        }

        const data = {
            name,
            email,
            username,
            role,
            ...(password ? { password } : {}),
        };

        if (isEditing && editingUserId) {
            router.put(`/admin/users/${editingUserId}`, data, {
                onSuccess: () => {
                    toast.success('Akun pengguna berhasil diperbarui');
                    setIsFormOpen(false);
                },
                onError: (errors) => {
                    const message = Object.values(errors)[0] || 'Gagal memperbarui pengguna';
                    toast.error(message);
                }
            });
        } else {
            router.post('/admin/users', data, {
                onSuccess: () => {
                    toast.success('Akun pengguna baru berhasil dibuat');
                    setIsFormOpen(false);
                },
                onError: (errors) => {
                    const message = Object.values(errors)[0] || 'Gagal membuat pengguna';
                    toast.error(message);
                }
            });
        }
    };

    const triggerDeleteConfirm = (user: UserRecord) => {
        if (user.id === currentUserId) {
            toast.error('Anda tidak dapat menghapus akun Anda sendiri.');
            return;
        }
        setUserToDelete({ id: user.id, name: user.name });
        setConfirmDeleteOpen(true);
    };

    const executeDelete = () => {
        if (!userToDelete) return;

        router.delete(`/admin/users/${userToDelete.id}`, {
            onSuccess: () => {
                toast.success(`Akun ${userToDelete.name} berhasil dihapus`);
                setConfirmDeleteOpen(false);
                setUserToDelete(null);
            },
            onError: () => toast.error('Gagal menghapus pengguna')
        });
    };

    const getRoleBadge = (roleName: string) => {
        switch (roleName) {
            case 'admin':
                return <Badge className="bg-red-500/10 text-red-600 hover:bg-red-500/15 border-red-200">Admin</Badge>;
            case 'bendahara':
                return <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/15 border-emerald-200">Bendahara</Badge>;
            case 'sekretaris':
                return <Badge className="bg-indigo-500/10 text-indigo-600 hover:bg-indigo-500/15 border-indigo-200">Sekretaris</Badge>;
            case 'pimpinan':
                return <Badge className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/15 border-amber-200">Ketua RT</Badge>;
            default:
                return <Badge variant="outline" className="text-neutral-500 border-neutral-200">Warga</Badge>;
        }
    };

    return (
        <>
            <Head title="Manajemen Pengguna & Kredensial" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
                            Manajemen Pengguna
                        </h1>
                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                            Kelola kredensial portal, tingkat otorisasi peran, dan tautan akun warga ke sistem SIMAKOM.
                        </p>
                    </div>
                    <div>
                        <Button 
                            onClick={openCreateModal}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white shadow-md hover:from-blue-700 hover:to-indigo-700"
                        >
                            <Plus className="mr-2 size-4" />
                            Tambah Pengguna Baru
                        </Button>
                    </div>
                </div>

                {/* Filters */}
                <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800">
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center text-lg font-bold text-neutral-800 dark:text-neutral-100">
                            <Filter className="mr-2 size-4 text-blue-600 dark:text-blue-400" />
                            Filter Pengguna
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                            <div className="relative col-span-2">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
                                <Input
                                    placeholder="Cari nama, email, atau username..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                            <div>
                                <SearchableSelect
                                    options={[
                                        { value: '', label: 'Semua Peran / Role' },
                                        ...roles.map((r) => ({ value: r.name, label: r.display_name, description: r.description || undefined })),
                                    ]}
                                    value={roleFilter}
                                    onChange={(val) => setRoleFilter(val)}
                                    placeholder="Semua Peran / Role"
                                    searchPlaceholder="Cari peran..."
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

                {/* Users Table Grid */}
                <Card className="overflow-hidden border-neutral-200/60 shadow-sm dark:border-neutral-800">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-neutral-500 dark:text-neutral-400">
                            <thead className="bg-neutral-50 text-xs uppercase text-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-300">
                                <tr>
                                    <th className="px-6 py-4 font-bold">Nama Pengguna</th>
                                    <th className="px-6 py-4 font-bold">Username / Login</th>
                                    <th className="px-6 py-4 font-bold">Email</th>
                                    <th className="px-6 py-4 font-bold">Level Peran</th>
                                    <th className="px-6 py-4 font-bold text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                {users.data.length > 0 ? (
                                    users.data.map((u) => (
                                        <tr key={u.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/20">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400">
                                                        <User className="size-4" />
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                                                            {u.name}
                                                            {u.id === currentUserId && (
                                                                <Badge className="bg-neutral-100 text-[10px] text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 border border-neutral-200">Anda</Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-medium text-neutral-800 dark:text-neutral-200">
                                                @{u.username}
                                            </td>
                                            <td className="px-6 py-4 text-xs font-mono text-neutral-600 dark:text-neutral-300">
                                                {u.email}
                                            </td>
                                            <td className="px-6 py-4">
                                                {getRoleBadge(u.role)}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Button 
                                                        variant="outline" 
                                                        size="icon" 
                                                        className="size-8"
                                                        onClick={() => openEditModal(u)}
                                                    >
                                                        <Edit className="size-3.5 text-neutral-600 dark:text-neutral-400" />
                                                    </Button>
                                                    <Button 
                                                        variant="outline" 
                                                        size="icon" 
                                                        disabled={u.id === currentUserId}
                                                        className="size-8 hover:bg-red-50 dark:hover:bg-red-950/20 disabled:opacity-50"
                                                        onClick={() => triggerDeleteConfirm(u)}
                                                    >
                                                        <Trash2 className="size-3.5 text-red-600 dark:text-red-400" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-neutral-400">
                                            Tidak ada data pengguna ditemukan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {users.total > 10 && (
                        <div className="flex items-center justify-between border-t border-neutral-200 px-6 py-4 dark:border-neutral-800">
                            <span className="text-xs text-neutral-500">
                                Menampilkan {users.data.length} dari {users.total} pengguna
                            </span>
                            <div className="flex items-center gap-2">
                                {users.links.map((link, idx) => {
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
                    <DialogContent className="sm:max-w-[480px]">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-extrabold flex items-center gap-2 text-neutral-900 dark:text-neutral-50">
                                {isEditing ? <Edit className="size-5 text-indigo-500" /> : <Plus className="size-5 text-blue-500" />}
                                {isEditing ? 'Ubah Akun Pengguna' : 'Tambah Akun Pengguna Baru'}
                            </DialogTitle>
                            <DialogDescription>
                                Lengkapi formulir kredensial dan hak akses pengurus di bawah ini.
                            </DialogDescription>
                        </DialogHeader>
                        
                        <form onSubmit={handleFormSubmit} className="space-y-4 pt-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="name" className="text-xs font-semibold">Nama Lengkap <span className="text-red-500">*</span></Label>
                                <Input 
                                    id="name" 
                                    value={name} 
                                    onChange={(e) => setName(e.target.value)} 
                                    placeholder="Masukkan nama lengkap..."
                                    required 
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="username" className="text-xs font-semibold">Username Login <span className="text-red-500">*</span></Label>
                                    <Input 
                                        id="username" 
                                        value={username} 
                                        onChange={(e) => setUsername(e.target.value)} 
                                        placeholder="Username login..."
                                        required 
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="role" className="text-xs font-semibold">Level Otoritas (Role) <span className="text-red-500">*</span></Label>
                                    <SearchableSelect
                                        options={roles.map((r) => ({
                                            value: r.name,
                                            label: r.display_name,
                                            description: r.description || undefined,
                                        }))}
                                        value={role}
                                        onChange={(val) => setRole(val)}
                                        placeholder="Pilih peran..."
                                        searchPlaceholder="Cari peran..."
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="email" className="text-xs font-semibold">Email Kredensial <span className="text-red-500">*</span></Label>
                                <div className="relative">
                                    <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
                                    <Input 
                                        id="email" 
                                        type="email"
                                        value={email} 
                                        onChange={(e) => setEmail(e.target.value)} 
                                        placeholder="nama@simakom.id"
                                        className="pl-9"
                                        required 
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="password" className="text-xs font-semibold">
                                    Password {isEditing && <span className="text-neutral-400 font-normal">(Isi hanya jika ingin mereset)</span>} {!isEditing && <span className="text-red-500">*</span>}
                                </Label>
                                <div className="relative">
                                    <Lock className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
                                    <Input 
                                        id="password" 
                                        type="password"
                                        value={password} 
                                        onChange={(e) => setPassword(e.target.value)} 
                                        placeholder="Minimal 8 karakter..."
                                        className="pl-9"
                                        required={!isEditing} 
                                    />
                                </div>
                            </div>

                            <DialogFooter className="pt-4">
                                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700 font-semibold">
                                    {isEditing ? 'Simpan Perubahan' : 'Buat Akun'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Custom Confirmation Modals */}
                <ConfirmModal
                    isOpen={confirmDeleteOpen}
                    onClose={() => setConfirmDeleteOpen(false)}
                    onConfirm={executeDelete}
                    title="Hapus Akun Pengguna?"
                    description={`Tindakan ini akan menghapus akun ${userToDelete?.name} secara permanen. Pengguna tidak akan bisa masuk ke portal SIMAKOM lagi.`}
                    confirmText="Hapus Akun"
                    type="danger"
                />

            </div>
        </>
    );
}
