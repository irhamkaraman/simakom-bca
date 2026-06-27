import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ChevronLeft, Save, User, Shield, Info, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { toast } from 'sonner';

interface Property {
    id: number;
    block: string;
    number: string;
    status: string;
}

interface Resident {
    id: number;
    name: string;
    nik: string;
    phone: string | null;
    status: string;
    is_head_of_family: boolean;
    family_card_number: string;
    gender: string;
    property_id: number | null;
    user?: {
        id: number;
        email: string;
        username: string;
        role: string;
    } | null;
}

interface Props {
    resident: Resident;
    properties: Property[];
}

export default function ResidentsEdit({ resident, properties }: Props) {
    const { auth } = usePage().props;
    const userRole = (auth?.user?.role as string) || 'warga';
    const isAdmin = userRole === 'admin';

    const { data, setData, put, processing, errors } = useForm({
        name: resident.name,
        nik: resident.nik,
        phone: resident.phone || '',
        status: resident.status,
        is_head_of_family: resident.is_head_of_family,
        family_card_number: resident.family_card_number,
        gender: resident.gender,
        property_id: resident.property_id ? String(resident.property_id) : '',
        email: resident.user?.email || '',
        username: resident.user?.username || '',
        password: '',
        role: resident.user?.role || 'warga',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/residents/${resident.id}`, {
            onSuccess: () => toast.success('Profil warga berhasil diperbarui'),
            onError: () => toast.error('Gagal memperbarui profil warga. Periksa kembali form input.')
        });
    };

    return (
        <>
            <Head title={`Edit Profil Warga: ${resident.name}`} />
            <div className="flex min-h-full flex-col gap-6 p-6">
                
                {/* Header with Back Button */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" className="size-9" asChild>
                        <Link href="/residents">
                            <ChevronLeft className="size-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
                            Edit Profil Warga
                        </h1>
                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                            Perbarui biodata resmi dan konfigurasi akun portal warga {resident.name}.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    
                    {/* Left Column: Personal Information & Property */}
                    <div className="md:col-span-2 flex flex-col gap-6">
                        
                        {/* Profile Info */}
                        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800">
                            <CardHeader className="pb-3 border-b border-neutral-100 dark:border-neutral-800">
                                <CardTitle className="flex items-center text-lg font-bold text-neutral-800 dark:text-neutral-100">
                                    <User className="mr-2 size-4 text-blue-600 dark:text-blue-400" />
                                    Profil & Biodata Warga
                                </CardTitle>
                                <CardDescription>Lengkapi data identitas resmi sesuai dengan KTP dan Kartu Keluarga.</CardDescription>
                            </CardHeader>
                            <CardContent className="pt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                
                                <div className="space-y-2">
                                    <Label htmlFor="name">Nama Lengkap</Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        required
                                    />
                                    {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="nik">Nomor Induk Kependudukan (NIK)</Label>
                                    <Input
                                        id="nik"
                                        value={data.nik}
                                        onChange={(e) => setData('nik', e.target.value)}
                                        required
                                        maxLength={16}
                                    />
                                    {errors.nik && <p className="text-xs text-red-500">{errors.nik}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="family_card_number">Nomor Kartu Keluarga (KK)</Label>
                                    <Input
                                        id="family_card_number"
                                        value={data.family_card_number}
                                        onChange={(e) => setData('family_card_number', e.target.value)}
                                        required
                                        maxLength={16}
                                    />
                                    {errors.family_card_number && <p className="text-xs text-red-500">{errors.family_card_number}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="gender">Jenis Kelamin</Label>
                                    <SearchableSelect
                                        options={[
                                            { value: 'laki-laki', label: 'Laki-laki' },
                                            { value: 'perempuan', label: 'Perempuan' },
                                        ]}
                                        value={data.gender}
                                        onChange={(val) => setData('gender', val)}
                                        placeholder="Pilih jenis kelamin"
                                        searchPlaceholder="Cari..."
                                    />
                                    {errors.gender && <p className="text-xs text-red-500">{errors.gender}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="phone">Nomor Telepon/WA</Label>
                                    <Input
                                        id="phone"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                    />
                                    {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">Status Tinggal</Label>
                                    <SearchableSelect
                                        options={[
                                            { value: 'aktif', label: 'Aktif (Tinggal)' },
                                            { value: 'pindah', label: 'Pindah' },
                                            { value: 'meninggal', label: 'Meninggal' },
                                        ]}
                                        value={data.status}
                                        onChange={(val) => setData('status', val)}
                                        placeholder="Pilih status tinggal"
                                        searchPlaceholder="Cari status..."
                                    />
                                    {errors.status && <p className="text-xs text-red-500">{errors.status}</p>}
                                </div>

                                <div className="sm:col-span-2 flex items-center space-x-2 pt-2">
                                    <Checkbox 
                                        id="is_head_of_family" 
                                        checked={data.is_head_of_family}
                                        onCheckedChange={(checked) => setData('is_head_of_family', !!checked)}
                                    />
                                    <Label htmlFor="is_head_of_family" className="text-sm font-medium leading-none cursor-pointer">
                                        Warga ini adalah Kepala Keluarga (KK)
                                    </Label>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Mapping Unit Properti */}
                        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800">
                            <CardHeader className="pb-3 border-b border-neutral-100 dark:border-neutral-800">
                                <CardTitle className="flex items-center text-lg font-bold text-neutral-800 dark:text-neutral-100">
                                    <Home className="mr-2 size-4 text-indigo-600 dark:text-indigo-400" />
                                    Pemetaan Unit Properti
                                </CardTitle>
                                <CardDescription>Petakan tempat tinggal warga pada unit blok perumahan Bumi Citra Alam.</CardDescription>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="space-y-2">
                                    <Label htmlFor="property_id">Unit Rumah / Properti</Label>
                                    <SearchableSelect
                                        options={[
                                            { value: '', label: 'Belum Ditentukan / Tidak Menetap' },
                                            ...properties.map((p) => ({
                                                value: String(p.id),
                                                label: `Blok ${p.block} - No. ${p.number}`,
                                                description: p.status,
                                            })),
                                        ]}
                                        value={data.property_id}
                                        onChange={(val) => setData('property_id', val)}
                                        placeholder="Pilih unit rumah..."
                                        searchPlaceholder="Cari blok atau nomor unit..."
                                    />
                                    {errors.property_id && <p className="text-xs text-red-500">{errors.property_id}</p>}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Portal Web Credentials */}
                    <div className="flex flex-col gap-6">
                        {isAdmin && (
                            <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/10">
                                <CardHeader className="pb-3 border-b border-neutral-100 dark:border-neutral-800">
                                    <CardTitle className="flex items-center text-lg font-bold text-neutral-800 dark:text-neutral-100">
                                        <Shield className="mr-2 size-4 text-emerald-600 dark:text-emerald-400" />
                                        Akses Portal Web
                                    </CardTitle>
                                    <CardDescription>Konfigurasikan atau edit kredensial login portal SIMAKOM.</CardDescription>
                                </CardHeader>
                                <CardContent className="pt-6 space-y-4">
                                    
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Alamat Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="nama@email.com"
                                        />
                                        {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="username">Username</Label>
                                        <Input
                                            id="username"
                                            value={data.username}
                                            onChange={(e) => setData('username', e.target.value)}
                                            placeholder="Contoh: ekoprasetyo"
                                        />
                                        {errors.username && <p className="text-xs text-red-500">{errors.username}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="password">Ganti Password (Opsional)</Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            placeholder="Biarkan kosong jika tidak ingin diubah"
                                        />
                                        {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="role">Hak Akses Peran (Role)</Label>
                                        <SearchableSelect
                                            options={[
                                                { value: 'warga', label: 'Warga', description: 'Melihat tagihan, agenda, mengadu' },
                                                { value: 'bendahara', label: 'Bendahara', description: 'Mengelola tagihan & laporan keuangan' },
                                                { value: 'sekretaris', label: 'Sekretaris', description: 'Agenda, notulen & surat-menyurat' },
                                                { value: 'pimpinan', label: 'Pimpinan (RT/RW)', description: 'Dashboard read-only & monitoring' },
                                                { value: 'admin', label: 'Administrator', description: 'Akses penuh ke semua fitur' },
                                            ]}
                                            value={data.role}
                                            onChange={(val) => setData('role', val)}
                                            placeholder="Pilih peran..."
                                            searchPlaceholder="Cari peran..."
                                        />
                                        {errors.role && <p className="text-xs text-red-500">{errors.role}</p>}
                                    </div>

                                    <div className="rounded-lg bg-blue-50/50 p-3.5 dark:bg-blue-950/20 border border-blue-200/50 dark:border-blue-900/30 flex items-start gap-2.5">
                                        <Info className="size-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                                        <p className="text-xs text-blue-700/90 dark:text-blue-300 leading-relaxed">
                                            Jika warga sebelumnya tidak memiliki akses, mengisi Email & Username otomatis akan membuatkan akun baru.
                                        </p>
                                    </div>

                                </CardContent>
                            </Card>
                        )}

                        {/* Form Submit buttons */}
                        <div className="flex gap-3">
                            <Button type="button" variant="outline" className="flex-1" asChild>
                                <Link href="/residents">Batal</Link>
                            </Button>
                            <Button 
                                type="submit" 
                                disabled={processing} 
                                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white shadow-sm hover:from-blue-700 hover:to-indigo-700"
                            >
                                <Save className="mr-2 size-4" />
                                Perbarui Warga
                            </Button>
                        </div>
                    </div>

                </form>
            </div>
        </>
    );
}
