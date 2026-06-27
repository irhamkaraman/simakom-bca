import React, { useState } from 'react';
import { Head, Link, router, usePage, useForm } from '@inertiajs/react';
import { ChevronLeft, Check, X, Search, Filter, Calendar, Home, DollarSign, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { toast } from 'sonner';
import { ConfirmModal } from '@/components/confirm-modal';

interface DuesBill {
    id: number;
    amount: number;
    month: number;
    year: number;
    status: string;
    resident?: {
        id: number;
        name: string;
        property?: {
            block: string;
            number: string;
        } | null;
    } | null;
    payments?: Array<{
        id: number;
        status: string;
        payment_method: string;
    }>;
}

interface Props {
    dues_bills: {
        data: DuesBill[];
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    residents: Array<{
        id: number;
        name: string;
    }>;
    filters: {
        status?: string;
        month?: string;
        year?: string;
        search?: string;
    };
}

export default function DuesIndex({ dues_bills, residents, filters }: Props) {
    const { auth } = usePage().props;
    const userRole = (auth?.user?.role as string) || 'warga';

    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [month, setMonth] = useState(filters.month || '');
    const [year, setYear] = useState(filters.year || '');

    // Confirm Modal States
    const [confirmApproveOpen, setConfirmApproveOpen] = useState(false);
    const [paymentToApprove, setPaymentToApprove] = useState<number | null>(null);

    const [confirmRejectOpen, setConfirmRejectOpen] = useState(false);
    const [paymentToReject, setPaymentToReject] = useState<number | null>(null);

    // Dues bill generation form states
    const [isGenerateOpen, setIsGenerateOpen] = useState(false);
    const generateForm = useForm({
        month: String(new Date().getMonth() + 1),
        year: String(new Date().getFullYear()),
        amount: '150000',
    });

    const handleFilter = () => {
        router.get('/finance/dues', { search, status, month, year }, { preserveState: true });
    };

    const handleReset = () => {
        setSearch('');
        setStatus('');
        setMonth('');
        setYear('');
        router.get('/finance/dues');
    };

    const triggerApprove = (paymentId: number) => {
        setPaymentToApprove(paymentId);
        setConfirmApproveOpen(true);
    };

    const executeApprove = () => {
        if (!paymentToApprove) return;
        
        router.post(`/finance/payment/${paymentToApprove}/approve`, {}, {
            onSuccess: () => {
                toast.success('Pembayaran iuran disetujui');
                setConfirmApproveOpen(false);
                setPaymentToApprove(null);
            },
            onError: () => toast.error('Gagal menyetujui pembayaran')
        });
    };

    const triggerReject = (paymentId: number) => {
        setPaymentToReject(paymentId);
        setConfirmRejectOpen(true);
    };

    const executeReject = () => {
        if (!paymentToReject) return;

        router.post(`/finance/payment/${paymentToReject}/reject`, {}, {
            onSuccess: () => {
                toast.success('Pembayaran iuran ditolak');
                setConfirmRejectOpen(false);
                setPaymentToReject(null);
            },
            onError: () => toast.error('Gagal menolak pembayaran')
        });
    };

    const handleGenerateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        generateForm.post('/finance/dues/generate', {
            onSuccess: () => {
                toast.success('Penerbitan tagihan bulanan massal berhasil.');
                setIsGenerateOpen(false);
            },
            onError: () => toast.error('Gagal men-generate tagihan. Periksa kembali parameter input.')
        });
    };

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
            <Head title="Manajemen Tagihan Iuran Warga" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                
                {/* Header with Back Button */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" className="size-9" asChild>
                            <Link href="/finance">
                                <ChevronLeft className="size-4" />
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
                                Daftar Tagihan Iuran Warga
                            </h1>
                            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                                Kelola tagihan wajib bulanan warga, verifikasi bukti transfer, dan lacak tunggakan iuran.
                            </p>
                        </div>
                    </div>

                    {['admin', 'bendahara'].includes(userRole) && (
                        <Dialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen}>
                            <DialogTrigger asChild>
                                <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white shadow-md hover:from-blue-700 hover:to-indigo-700 shrink-0">
                                    <Plus className="mr-2 size-4" />
                                    Generate Tagihan Baru
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                    <DialogTitle>Generate Tagihan Bulanan</DialogTitle>
                                </DialogHeader>
                                <form onSubmit={handleGenerateSubmit} className="space-y-4 pt-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="gen_month">Bulan</Label>
                                        <SearchableSelect
                                            options={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => ({
                                                value: String(m),
                                                label: getMonthName(m),
                                            }))}
                                            value={generateForm.data.month}
                                            onChange={(val) => generateForm.setData('month', val)}
                                            placeholder="Pilih Bulan..."
                                            searchPlaceholder="Cari bulan..."
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="gen_year">Tahun</Label>
                                        <SearchableSelect
                                            options={[2025, 2026, 2027, 2028, 2029, 2030].map((y) => ({
                                                value: String(y),
                                                label: String(y),
                                            }))}
                                            value={generateForm.data.year}
                                            onChange={(val) => generateForm.setData('year', val)}
                                            placeholder="Pilih Tahun..."
                                            searchPlaceholder="Cari tahun..."
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="gen_amount">Nominal Tagihan (Rp)</Label>
                                        <Input
                                            id="gen_amount"
                                            type="number"
                                            value={generateForm.data.amount}
                                            onChange={(e) => generateForm.setData('amount', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="rounded-lg bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/50 p-3 text-xs text-amber-700 dark:text-amber-300">
                                        <strong>Catatan:</strong> Tagihan hanya akan dibuat untuk warga yang belum memiliki tagihan pada periode yang dipilih (mencegah duplikasi).
                                    </div>
                                    <Button type="submit" disabled={generateForm.processing} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md">
                                        Generate Tagihan Massal
                                    </Button>
                                </form>
                            </DialogContent>
                        </Dialog>
                    )}
                </div>

                {/* Filter Card */}
                <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800">
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center text-lg font-bold text-neutral-800 dark:text-neutral-100">
                            <Filter className="mr-2 size-4 text-blue-600 dark:text-blue-400" />
                            Pencarian & Penyaringan
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
                            <div className="relative col-span-2">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
                                <Input
                                    placeholder="Cari nama warga..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                            <div>
                                <SearchableSelect
                                    options={[
                                        { value: '', label: 'Semua Status' },
                                        { value: 'paid', label: 'Lunas (Paid)' },
                                        { value: 'unpaid', label: 'Belum Bayar (Unpaid)' },
                                        { value: 'pending', label: 'Tertunda (Pending)' },
                                    ]}
                                    value={status}
                                    onChange={(val) => setStatus(val)}
                                    placeholder="Semua Status"
                                    searchPlaceholder="Cari status..."
                                />
                            </div>
                            <div>
                                <SearchableSelect
                                    options={[
                                        { value: '', label: 'Semua Bulan' },
                                        ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => ({
                                            value: String(m),
                                            label: getMonthName(m),
                                        })),
                                    ]}
                                    value={month}
                                    onChange={(val) => setMonth(val)}
                                    placeholder="Semua Bulan"
                                    searchPlaceholder="Cari bulan..."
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

                {/* Ledger Data Table */}
                <Card className="overflow-hidden border-neutral-200/60 shadow-sm dark:border-neutral-800">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-neutral-500 dark:text-neutral-400">
                            <thead className="bg-neutral-50 text-xs uppercase text-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-300">
                                <tr>
                                    <th className="px-6 py-4 font-bold">Warga</th>
                                    <th className="px-6 py-4 font-bold">Periode Iuran</th>
                                    <th className="px-6 py-4 font-bold">Jumlah Wajib</th>
                                    <th className="px-6 py-4 font-bold">Status Bayar</th>
                                    <th className="px-6 py-4 font-bold text-center">Aksi / Verifikasi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                {dues_bills.data.length > 0 ? (
                                    dues_bills.data.map((bill) => {
                                        // Check if there is an associated payment requiring approval
                                        const pendingPayment = bill.payments?.find(p => p.status === 'pending');
                                        return (
                                            <tr key={bill.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/20">
                                                <td className="px-6 py-4">
                                                    <div className="font-semibold text-neutral-900 dark:text-neutral-100">
                                                        {bill.resident?.name || 'Warga Terhapus'}
                                                    </div>
                                                    {bill.resident?.property && (
                                                        <div className="flex items-center gap-1 text-xs text-neutral-400 mt-0.5">
                                                            <Home className="size-3" />
                                                            <span>Blok {bill.resident.property.block} - No. {bill.resident.property.number}</span>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-1.5 text-neutral-800 dark:text-neutral-200 font-medium">
                                                        <Calendar className="size-3.5 text-blue-500" />
                                                        <span>{getMonthName(bill.month)} {bill.year}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-bold text-neutral-900 dark:text-white">
                                                    {formatIDR(bill.amount)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Badge className={
                                                        bill.status === 'paid' ? 'bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-500/15' :
                                                        bill.status === 'pending' ? 'bg-amber-500/10 text-amber-600 hover:bg-amber-500/15' : 'bg-red-500/10 text-red-600 hover:bg-red-500/15'
                                                    }>
                                                        {bill.status === 'paid' ? 'Lunas (Paid)' : bill.status === 'pending' ? 'Menunggu Konfirmasi' : 'Belum Bayar (Unpaid)'}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        {bill.status === 'paid' ? (
                                                            <Button 
                                                                disabled
                                                                className="bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 border border-green-200/40 h-8 font-semibold text-xs px-3 py-1 flex items-center gap-1 cursor-not-allowed opacity-80"
                                                            >
                                                                <Check className="size-3.5" />
                                                                Telah Disetujui
                                                            </Button>
                                                        ) : pendingPayment && ['admin', 'bendahara'].includes(userRole) ? (
                                                            <>
                                                                <Button 
                                                                    onClick={() => triggerApprove(pendingPayment.id)}
                                                                    className="bg-green-600 text-white hover:bg-green-700 h-8 font-semibold text-xs px-3 py-1 flex items-center gap-1"
                                                                >
                                                                    <Check className="size-3.5" />
                                                                    Setujui
                                                                </Button>
                                                                <Button 
                                                                    onClick={() => triggerReject(pendingPayment.id)}
                                                                    variant="outline" 
                                                                    className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 h-8 font-semibold text-xs px-3 py-1 flex items-center gap-1"
                                                                >
                                                                    <X className="size-3.5" />
                                                                    Tolak
                                                                </Button>
                                                            </>
                                                        ) : (
                                                            <span className="text-xs text-neutral-400">-</span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-neutral-400">
                                            Tidak ada tagihan iuran ditemukan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {dues_bills.total > 15 && (
                        <div className="flex items-center justify-between border-t border-neutral-200 px-6 py-4 dark:border-neutral-800">
                            <span className="text-xs text-neutral-500">
                                Menampilkan {dues_bills.data.length} dari {dues_bills.total} tagihan
                            </span>
                            <div className="flex items-center gap-2">
                                {dues_bills.links.map((link, idx) => {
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
                    isOpen={confirmApproveOpen}
                    onClose={() => setConfirmApproveOpen(false)}
                    onConfirm={executeApprove}
                    title="Setujui Pembayaran Iuran?"
                    description="Tindakan ini akan memverifikasi bukti transfer dan memperbarui status tagihan iuran bulanan warga menjadi LUNAS."
                    confirmText="Setujui Pembayaran"
                    type="info"
                />

                <ConfirmModal
                    isOpen={confirmRejectOpen}
                    onClose={() => setConfirmRejectOpen(false)}
                    onConfirm={executeReject}
                    title="Tolak Bukti Pembayaran?"
                    description="Tindakan ini akan membatalkan verifikasi bukti transfer dan mengembalikan status tagihan iuran warga menjadi BELUM BAYAR."
                    confirmText="Tolak Pembayaran"
                    type="danger"
                />
            </div>
        </>
    );
}
