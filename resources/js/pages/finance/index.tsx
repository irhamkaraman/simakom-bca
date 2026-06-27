import React, { useState } from 'react';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import { 
    Coins, 
    ArrowUpRight, 
    ArrowDownRight, 
    Wallet, 
    Plus, 
    History, 
    FileText, 
    DollarSign, 
    Clock,
    UserCheck,
    CheckCircle,
    XCircle,
    Home,
    AlertCircle,
    Calendar,
    ArrowRight,
    QrCode,
    Sparkles,
    Search
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { toast } from 'sonner';

interface WargaData {
    resident: {
        id: number;
        name: string;
        property?: {
            block: string;
            number: string;
        } | null;
    };
    unpaid_bills: Array<{
        id: number;
        amount: number;
        month: number;
        year: number;
    }>;
    personal_history: {
        data: Array<{
            id: number;
            amount: number;
            month: number;
            year: number;
            status: string;
            payments?: Array<{
                id: number;
                payment_method: string;
                status: string;
                created_at: string;
            }>;
        }>;
        total: number;
    };
}

interface Props {
    warga_data?: WargaData | null;
    metrics?: {
        total_pemasukan: number;
        total_pengeluaran: number;
        saldo_kas: number;
    };
    recent_payments?: {
        data: Array<{
            id: number;
            amount: number;
            payment_date: string;
            payment_method: string;
            status: string;
            notes: string | null;
            resident?: {
                id: number;
                name: string;
            };
        }>;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    recent_expenses?: {
        data: Array<{
            id: number;
            title: string;
            amount: number;
            expense_date: string;
            description: string | null;
            approved_by_user?: {
                name: string;
            };
        }>;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    chart_data?: Array<{
        name: string;
        Pemasukan: number;
        Pengeluaran: number;
    }>;
    residents?: Array<{
        id: number;
        name: string;
    }>;
    filters?: {
        search_payment?: string;
        search_expense?: string;
    };
    error?: string;
}

export default function FinanceIndex({ 
    warga_data, 
    metrics, 
    recent_payments, 
    recent_expenses, 
    chart_data,
    residents = [],
    filters = {},
    error 
}: Props) {
    const { auth } = usePage().props;
    const userRole = (auth?.user?.role as string) || 'warga';
    const isWarga = userRole === 'warga';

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

    // -------------------------------------------------------------
    // SCENARIO 1: CITIZEN VIEW (PORTAL WARGA)
    // -------------------------------------------------------------
    if (isWarga) {
        if (error || !warga_data) {
            return (
                <>
                    <Head title="Keuangan & Iuran Saya" />
                    <div className="flex h-full flex-1 flex-col items-center justify-center p-8 text-center">
                        <AlertCircle className="size-12 text-rose-500 mb-4" />
                        <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-200">
                            Akses Portal Terbatas
                        </h2>
                        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2 max-w-md">
                            {error || 'Profil warga kependudukan Anda belum terdaftar di dalam sistem RT. Hubungi sekretaris/admin untuk memetakan NIK Anda.'}
                        </p>
                    </div>
                </>
            );
        }

        const { resident, unpaid_bills, personal_history } = warga_data;
        const totalUnpaidNominal = unpaid_bills.reduce((sum, b) => sum + Number(b.amount), 0);

        // Citizen receipt upload form
        const [isConfirmOpen, setIsConfirmOpen] = useState(false);
        const confirmForm = useForm({
            dues_bill_id: '',
            resident_id: resident.id,
            amount: '150000',
            payment_date: new Date().toISOString().split('T')[0],
            payment_method: 'transfer',
            status: 'pending', // Warga uploads as pending, waiting for Bendahara
            notes: '',
        });

        const handleConfirmSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            confirmForm.post('/finance/payment', {
                onSuccess: () => {
                    toast.success('Bukti pembayaran berhasil dikirim. Menunggu verifikasi bendahara.');
                    setIsConfirmOpen(false);
                    confirmForm.reset();
                },
                onError: () => toast.error('Gagal mengirim konfirmasi. Periksa kembali form input.')
            });
        };

        return (
            <>
                <Head title="Keuangan & Tagihan Iuran Saya" />
                <div className="flex min-h-full pb-16 flex-1 flex-col gap-6 p-6">
                    
                    {/* Header */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
                                Keuangan & Iuran Saya
                            </h1>
                            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                                Lacak tagihan iuran bulanan wajib, konfirmasi pembayaran bank transfer, dan monitor riwayat transaksi.
                            </p>
                        </div>
                        {unpaid_bills.length > 0 && (
                            <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
                                <DialogTrigger asChild>
                                    <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white shadow-md hover:from-blue-700 hover:to-indigo-700">
                                        <Plus className="mr-2 size-4" />
                                        Konfirmasi Pembayaran (Upload Bukti)
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px]">
                                    <DialogHeader>
                                        <DialogTitle>Kirim Bukti Pembayaran</DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={handleConfirmSubmit} className="space-y-4 pt-4">
                                        
                                        <div className="space-y-2">
                                            <Label htmlFor="dues_bill_id">Pilih Periode Tagihan</Label>
                                            <SearchableSelect
                                                options={[
                                                    { value: '', label: '-- Pilih Bulan Tagihan --' },
                                                    ...unpaid_bills.map((bill) => ({
                                                        value: String(bill.id),
                                                        label: `Bulan ${getMonthName(bill.month)} ${bill.year} - ${formatIDR(bill.amount)}`,
                                                    })),
                                                ]}
                                                value={confirmForm.data.dues_bill_id}
                                                onChange={(val) => confirmForm.setData('dues_bill_id', val)}
                                                placeholder="Pilih Bulan Tagihan..."
                                                searchPlaceholder="Cari periode..."
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="amount">Jumlah Transfer (Rp)</Label>
                                            <Input
                                                id="amount"
                                                type="number"
                                                value={confirmForm.data.amount}
                                                onChange={(e) => confirmForm.setData('amount', e.target.value)}
                                                required
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="payment_date">Tanggal Transfer</Label>
                                                <Input
                                                    id="payment_date"
                                                    type="date"
                                                    value={confirmForm.data.payment_date}
                                                    onChange={(e) => confirmForm.setData('payment_date', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="payment_method">Metode</Label>
                                                <Input
                                                    id="payment_method"
                                                    value="Transfer Bank"
                                                    disabled
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="notes">Catatan Tambahan (Nama Pengirim / Bank)</Label>
                                            <Input
                                                id="notes"
                                                value={confirmForm.data.notes}
                                                onChange={(e) => confirmForm.setData('notes', e.target.value)}
                                                placeholder="Contoh: Transfer atas nama Budi via Bank BCA"
                                            />
                                        </div>

                                        <div className="rounded-lg bg-blue-50/50 p-3 text-xs text-blue-700 dark:bg-blue-950/20 dark:text-blue-300 border border-blue-200/50">
                                            <strong>Info Transfer RT:</strong><br />
                                            Bank Mandiri: 125-00-9876543-21<br />
                                            a.n. Perumahan Bumi Citra Alam
                                        </div>

                                        <Button type="submit" disabled={confirmForm.processing} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                                            Kirim Bukti Transfer
                                        </Button>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                        <Card className="border-none bg-gradient-to-br from-indigo-600 to-blue-700 text-white shadow-md">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-xs font-semibold uppercase text-indigo-100 flex items-center justify-between">
                                    Total Kewajiban Belum Bayar
                                    <AlertCircle className="size-4.5 opacity-80" />
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-extrabold">{formatIDR(totalUnpaidNominal)}</div>
                                <p className="text-xs text-indigo-100/80 mt-1">Total {unpaid_bills.length} bulan tagihan berjalan</p>
                            </CardContent>
                        </Card>

                        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-xs font-semibold uppercase text-neutral-400">Unit Terdaftar</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-extrabold text-neutral-900 dark:text-white flex items-center gap-1.5">
                                    <Home className="size-5 text-indigo-500" />
                                    {resident.property ? `Blok ${resident.property.block} - No. ${resident.property.number}` : 'Tidak Menetap'}
                                </div>
                                <p className="text-[10px] text-neutral-400 mt-1">SIMAKOM BCA - RT 05 / RW 12</p>
                            </CardContent>
                        </Card>

                        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800 bg-emerald-50/10 dark:bg-emerald-950/5 border-emerald-200/30">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-xs font-semibold uppercase text-emerald-600 dark:text-emerald-400 flex items-center justify-between">
                                    Metode Pembayaran Online
                                    <Sparkles className="size-4 text-emerald-500" />
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex items-center gap-4">
                                <QrCode className="size-12 text-neutral-800 dark:text-white shrink-0" />
                                <div>
                                    <div className="font-bold text-xs text-neutral-900 dark:text-white">QRIS RT 05 BCA</div>
                                    <p className="text-[10px] text-neutral-400 mt-0.5">Scan e-wallet / mobile banking untuk iuran instan.</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Personal Invoice List */}
                    <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800 overflow-hidden">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold text-neutral-800 dark:text-neutral-100">
                                Riwayat Periode Iuran Saya
                            </CardTitle>
                            <CardDescription>Daftar invoice bulanan beserta status transaksi verifikasi bendahara.</CardDescription>
                        </CardHeader>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-neutral-500 dark:text-neutral-400">
                                <thead className="bg-neutral-50 text-xs uppercase text-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-300 font-bold">
                                    <tr>
                                        <th className="px-6 py-4">Bulan Tagihan</th>
                                        <th className="px-6 py-4">Jumlah Wajib</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Detail Pengiriman</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                    {personal_history.data.map((bill) => {
                                        const payment = bill.payments?.[0];
                                        return (
                                            <tr key={bill.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/20">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2 font-bold text-neutral-900 dark:text-white">
                                                        <Calendar className="size-4 text-blue-500" />
                                                        {getMonthName(bill.month)} {bill.year}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-extrabold text-neutral-900 dark:text-white">
                                                    {formatIDR(bill.amount)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Badge className={
                                                        bill.status === 'paid' ? 'bg-green-500/10 text-green-600 dark:text-green-400' :
                                                        bill.status === 'pending' ? 'bg-amber-500/10 text-amber-600' : 'bg-red-500/10 text-red-600'
                                                    }>
                                                        {bill.status === 'paid' ? 'Lunas' : bill.status === 'pending' ? 'Menunggu Verifikasi' : 'Belum Bayar'}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-xs">
                                                    {payment ? (
                                                        <div className="text-neutral-500">
                                                            Dikirim via <span className="font-semibold uppercase">{payment.payment_method}</span>
                                                            {payment.created_at && (
                                                                <div className="text-[10px] text-neutral-400 mt-0.5">
                                                                    Pada: {new Date(payment.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-neutral-400 font-medium">Belum ada pembayaran dikonfirmasi</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                </div>
            </>
        );
    }

    // -------------------------------------------------------------
    // SCENARIO 2: TREASURER VIEW (ADMIN, BENDAHARA, KETUA RT)
    // -------------------------------------------------------------
    // Safety check for metrics
    if (!metrics || !recent_payments || !recent_expenses || !chart_data) return null;

    const [isPaymentOpen, setIsPaymentOpen] = useState(false);
    const [isExpenseOpen, setIsExpenseOpen] = useState(false);

    const paymentForm = useForm({
        resident_id: '',
        dues_bill_id: '',
        amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        payment_method: 'transfer',
        status: 'approved',
        notes: '',
    });

    const expenseForm = useForm({
        title: '',
        amount: '',
        description: '',
        expense_date: new Date().toISOString().split('T')[0],
    });

    const handlePaymentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        paymentForm.post('/finance/payment', {
            onSuccess: () => {
                toast.success('Penerimaan pembayaran iuran berhasil dicatat');
                setIsPaymentOpen(false);
                paymentForm.reset();
            },
            onError: () => toast.error('Gagal mencatat pembayaran. Lengkapi form input.')
        });
    };

    const handleExpenseSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        expenseForm.post('/finance/expense', {
            onSuccess: () => {
                toast.success('Pengeluaran operasional berhasil dicatat');
                setIsExpenseOpen(false);
                expenseForm.reset();
            },
            onError: () => toast.error('Gagal mencatat pengeluaran.')
        });
    };

    const [searchPayment, setSearchPayment] = useState(filters?.search_payment || '');
    const [searchExpense, setSearchExpense] = useState(filters?.search_expense || '');

    const handleSearchPayment = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/finance', {
            ...filters,
            search_payment: searchPayment,
        }, { preserveState: true });
    };

    const handleSearchExpense = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/finance', {
            ...filters,
            search_expense: searchExpense,
        }, { preserveState: true });
    };

    const maxVal = Math.max(...chart_data.flatMap(d => [d.Pemasukan, d.Pengeluaran]), 1);

    return (
        <>
            <Head title="Keuangan & Kas Komunitas" />
            <div className="flex min-h-full pb-16 flex-1 flex-col gap-6 p-6">
                
                {/* Header Section */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
                            <Coins className="text-amber-500 size-8" />
                            Keuangan & Kas Perumahan
                        </h1>
                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                            Monitor saldo kas RT, pencatatan iuran warga, dan pengeluaran operasional lingkungan secara transparan.
                        </p>
                    </div>
                    
                    {/* Action buttons (Admin & Bendahara only, Pimpinan read-only) */}
                    {['admin', 'bendahara'].includes(userRole) && (
                        <div className="flex items-center gap-3">
                            <Button variant="outline" asChild>
                                <Link href="/finance/dues">
                                    <FileText className="mr-2 size-4 text-blue-500" />
                                    Daftar Tagihan Iuran
                                </Link>
                            </Button>

                            {/* Payment Dialog */}
                            <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
                                <DialogTrigger asChild>
                                    <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 font-semibold text-white shadow-md hover:from-emerald-700 hover:to-teal-700">
                                        <Plus className="mr-2 size-4" />
                                        Catat Penerimaan
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px]">
                                    <DialogHeader>
                                        <DialogTitle>Catat Pembayaran Iuran</DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={handlePaymentSubmit} className="space-y-4 pt-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="resident_id">Warga</Label>
                                            <SearchableSelect
                                                options={residents.map((r) => ({
                                                    value: String(r.id),
                                                    label: r.name,
                                                }))}
                                                value={paymentForm.data.resident_id}
                                                onChange={(val) => paymentForm.setData('resident_id', val)}
                                                placeholder="Pilih Warga..."
                                                searchPlaceholder="Cari warga..."
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="amount">Jumlah Pembayaran (Rp)</Label>
                                            <Input
                                                id="amount"
                                                type="number"
                                                value={paymentForm.data.amount}
                                                onChange={(e) => paymentForm.setData('amount', e.target.value)}
                                                required
                                                placeholder="150000"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="payment_date">Tanggal</Label>
                                                <Input
                                                    id="payment_date"
                                                    type="date"
                                                    value={paymentForm.data.payment_date}
                                                    onChange={(e) => paymentForm.setData('payment_date', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="payment_method">Metode</Label>
                                                <SearchableSelect
                                                    options={[
                                                        { value: 'transfer', label: 'Transfer Bank' },
                                                        { value: 'cash', label: 'Tunai (Cash)' },
                                                    ]}
                                                    value={paymentForm.data.payment_method}
                                                    onChange={(val) => paymentForm.setData('payment_method', val)}
                                                    placeholder="Pilih metode..."
                                                    searchPlaceholder="Cari..."
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="notes">Keterangan</Label>
                                            <Input
                                                id="notes"
                                                value={paymentForm.data.notes}
                                                onChange={(e) => paymentForm.setData('notes', e.target.value)}
                                                placeholder="Contoh: Iuran Mei Eko Blok A-01"
                                            />
                                        </div>
                                        <Button type="submit" disabled={paymentForm.processing} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                                            Simpan Transaksi
                                        </Button>
                                    </form>
                                </DialogContent>
                            </Dialog>

                            {/* Expense Dialog */}
                            <Dialog open={isExpenseOpen} onOpenChange={setIsExpenseOpen}>
                                <DialogTrigger asChild>
                                    <Button className="bg-gradient-to-r from-red-600 to-rose-600 font-semibold text-white shadow-md hover:from-red-700 hover:to-rose-700">
                                        <Plus className="mr-2 size-4" />
                                        Catat Pengeluaran
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px]">
                                    <DialogHeader>
                                        <DialogTitle>Catat Pengeluaran Kas RT</DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={handleExpenseSubmit} className="space-y-4 pt-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="title">Keperluan / Kategori</Label>
                                            <Input
                                                id="title"
                                                value={expenseForm.data.title}
                                                onChange={(e) => expenseForm.setData('title', e.target.value)}
                                                required
                                                placeholder="Contoh: Honor Satpam Mei"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="amount">Jumlah Pengeluaran (Rp)</Label>
                                            <Input
                                                id="amount"
                                                type="number"
                                                value={expenseForm.data.amount}
                                                onChange={(e) => expenseForm.setData('amount', e.target.value)}
                                                required
                                                placeholder="1200000"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="expense_date">Tanggal Pengeluaran</Label>
                                            <Input
                                                id="expense_date"
                                                type="date"
                                                value={expenseForm.data.expense_date}
                                                onChange={(e) => expenseForm.setData('expense_date', e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="description">Deskripsi Lengkap</Label>
                                            <Input
                                                id="description"
                                                value={expenseForm.data.description}
                                                onChange={(e) => expenseForm.setData('description', e.target.value)}
                                                placeholder="Keterangan pendukung pembelian..."
                                            />
                                        </div>
                                        <Button type="submit" disabled={expenseForm.processing} className="w-full bg-red-600 hover:bg-red-700 text-white">
                                            Simpan Pengeluaran
                                        </Button>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    )}
                </div>

                {/* Metrics Cards */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                    <Card className="border-none bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-semibold tracking-wide uppercase text-blue-100 flex items-center justify-between">
                                Saldo Kas RT Saat Ini
                                <Wallet className="size-5 opacity-80" />
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-2">
                            <div className="text-3xl font-extrabold tracking-tight">
                                {formatIDR(metrics.saldo_kas)}
                            </div>
                            <p className="mt-1 text-xs text-blue-100/80">
                                Akumulasi saldo kas riil (Pemasukan - Pengeluaran)
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-none bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-semibold tracking-wide uppercase text-emerald-100 flex items-center justify-between">
                                Total Pemasukan
                                <ArrowUpRight className="size-5 opacity-80" />
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-2">
                            <div className="text-3xl font-extrabold tracking-tight">
                                {formatIDR(metrics.total_pemasukan)}
                            </div>
                            <p className="mt-1 text-xs text-emerald-100/80">
                                Total iuran terbayarkan & pendapatan RT
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-none bg-gradient-to-br from-rose-600 to-red-700 text-white shadow-lg">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-semibold tracking-wide uppercase text-rose-100 flex items-center justify-between">
                                Total Pengeluaran
                                <ArrowDownRight className="size-5 opacity-80" />
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-2">
                            <div className="text-3xl font-extrabold tracking-tight">
                                {formatIDR(metrics.total_pengeluaran)}
                            </div>
                            <p className="mt-1 text-xs text-rose-100/80">
                                Anggaran operasional & perbaikan lingkungan
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Dashboard Analytics & Chart */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <Card className="lg:col-span-2 border-neutral-200/60 shadow-sm dark:border-neutral-800">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold text-neutral-800 dark:text-neutral-100">
                                Kinerja Keuangan (Pemasukan vs Pengeluaran)
                            </CardTitle>
                            <CardDescription>Visualisasi anggaran kas perumahan 6 bulan terakhir.</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="relative flex flex-col justify-end gap-6 h-64 border-b border-neutral-200 dark:border-neutral-800 pb-2">
                                <div className="flex justify-between items-end h-full px-4">
                                    {chart_data.map((data, idx) => {
                                        const inHeight = (data.Pemasukan / maxVal) * 100;
                                        const outHeight = (data.Pengeluaran / maxVal) * 100;

                                        return (
                                            <div key={idx} className="flex flex-col items-center gap-2 w-1/6">
                                                <div className="flex gap-2 items-end justify-center h-48 w-full">
                                                    <div 
                                                        style={{ height: `${Math.max(inHeight, 3)}%` }} 
                                                        className="w-4 rounded-t-sm bg-gradient-to-t from-emerald-500 to-emerald-400 shadow-sm"
                                                        title={`Pemasukan: ${formatIDR(data.Pemasukan)}`}
                                                    />
                                                    <div 
                                                        style={{ height: `${Math.max(outHeight, 3)}%` }} 
                                                        className="w-4 rounded-t-sm bg-gradient-to-t from-rose-500 to-rose-400 shadow-sm"
                                                        title={`Pengeluaran: ${formatIDR(data.Pengeluaran)}`}
                                                    />
                                                </div>
                                                <span className="text-[10px] font-bold text-neutral-400 truncate w-full text-center">
                                                    {data.name}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                            <div className="flex items-center justify-center gap-6 mt-4 text-xs font-semibold">
                                <div className="flex items-center gap-2">
                                    <span className="size-3 rounded-full bg-emerald-500" />
                                    <span className="text-neutral-600 dark:text-neutral-300">Pemasukan (Iuran)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="size-3 rounded-full bg-rose-500" />
                                    <span className="text-neutral-600 dark:text-neutral-300">Pengeluaran (Operasional)</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-1.5">
                                <History className="size-4 text-indigo-500" />
                                Alokasi Kas
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm leading-relaxed">
                            <div className="rounded-lg bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200/50 p-4">
                                <h3 className="font-semibold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                                    <CheckCircle className="size-4 text-indigo-500" />
                                    Transparansi Publik
                                </h3>
                                <p className="mt-1 text-xs text-indigo-800/90 dark:text-indigo-300/80">
                                    Setiap warga dapat memantau keluar masuknya kas. Bendahara berkewajiban mengunggah nota pengeluaran operasional setiap bulannya.
                                </p>
                            </div>
                            <div className="rounded-lg bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/50 p-4">
                                <h3 className="font-semibold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                                    <Clock className="size-4 text-amber-500" />
                                    Info Tagihan Otomatis
                                </h3>
                                <p className="mt-1 text-xs text-amber-800/90 dark:text-amber-300/80">
                                    Tagihan iuran bulanan sebesar <strong>Rp 150.000</strong> di-generate otomatis setiap tanggal 1. Batas akhir transfer adalah tanggal 10.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Ledgers Details */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-2">
                                <ArrowUpRight className="text-emerald-500 size-5" />
                                Riwayat Pemasukan Terakhir
                            </CardTitle>
                            <CardDescription>Penerimaan iuran warga perumahan terbaru.</CardDescription>
                            
                            <form onSubmit={handleSearchPayment} className="mt-3 relative flex items-center gap-2">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 size-4 text-neutral-400 top-1/2 -translate-y-1/2" />
                                    <Input
                                        value={searchPayment}
                                        onChange={(e) => setSearchPayment(e.target.value)}
                                        placeholder="Cari nama warga..."
                                        className="pl-9 h-9 text-xs"
                                    />
                                </div>
                                <Button type="submit" size="sm" className="h-9 px-3 text-xs bg-emerald-600 hover:bg-emerald-700">Cari</Button>
                                {filters?.search_payment && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-9 px-3 text-xs"
                                        onClick={() => {
                                            setSearchPayment('');
                                            router.get('/finance', { ...filters, search_payment: '' }, { preserveState: true });
                                        }}
                                    >
                                        Reset
                                    </Button>
                                )}
                            </form>
                        </CardHeader>
                        <CardContent className="px-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-neutral-50 dark:bg-neutral-900/60 uppercase text-neutral-500 dark:text-neutral-400 font-bold">
                                        <tr>
                                            <th className="px-6 py-3">Warga</th>
                                            <th className="px-6 py-3">Jumlah</th>
                                            <th className="px-6 py-3">Metode</th>
                                            <th className="px-6 py-3 text-center">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
                                        {recent_payments.data.length > 0 ? (
                                            recent_payments.data.map((payment) => (
                                                <tr key={payment.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/10">
                                                    <td className="px-6 py-3.5 font-semibold text-neutral-950 dark:text-neutral-50">
                                                        {payment.resident?.name || 'Warga Terhapus'}
                                                    </td>
                                                    <td className="px-6 py-3.5 font-bold text-emerald-600 dark:text-emerald-400">
                                                        {formatIDR(payment.amount)}
                                                    </td>
                                                    <td className="px-6 py-3.5 uppercase font-medium">
                                                        {payment.payment_method}
                                                    </td>
                                                    <td className="px-6 py-3.5 text-center">
                                                        <Badge className={
                                                            payment.status === 'approved' ? 'bg-green-500/10 text-green-600 hover:bg-green-500/15' : 
                                                            payment.status === 'pending' ? 'bg-amber-500/10 text-amber-600 hover:bg-amber-500/15' : 'bg-red-500/10 text-red-600 hover:bg-red-500/15'
                                                        }>
                                                            {payment.status}
                                                        </Badge>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-10 text-center text-neutral-400">
                                                    Tidak ada riwayat pemasukan ditemukan.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {recent_payments.total > 8 && (
                                <div className="flex items-center justify-between border-t border-neutral-100 px-6 py-3 dark:border-neutral-800/60 mt-4">
                                    <span className="text-[10px] text-neutral-500">
                                        Total {recent_payments.total} data
                                    </span>
                                    <div className="flex items-center gap-1">
                                        {recent_payments.links.map((link, idx) => {
                                            if (link.url === null) return null;
                                            return (
                                                <Button
                                                    key={idx}
                                                    variant={link.active ? 'default' : 'outline'}
                                                    size="sm"
                                                    asChild
                                                    className="h-7 px-2 text-[10px]"
                                                >
                                                    <Link 
                                                        href={link.url}
                                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                                        preserveState
                                                    />
                                                </Button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-2">
                                <ArrowDownRight className="text-rose-500 size-5" />
                                Riwayat Pengeluaran Terakhir
                            </CardTitle>
                            <CardDescription>Log pengeluaran operasional RT perumahan terbaru.</CardDescription>
                            
                            <form onSubmit={handleSearchExpense} className="mt-3 relative flex items-center gap-2">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 size-4 text-neutral-400 top-1/2 -translate-y-1/2" />
                                    <Input
                                        value={searchExpense}
                                        onChange={(e) => setSearchExpense(e.target.value)}
                                        placeholder="Cari keperluan..."
                                        className="pl-9 h-9 text-xs"
                                    />
                                </div>
                                <Button type="submit" size="sm" className="h-9 px-3 text-xs bg-rose-600 hover:bg-rose-700">Cari</Button>
                                {filters?.search_expense && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-9 px-3 text-xs"
                                        onClick={() => {
                                            setSearchExpense('');
                                            router.get('/finance', { ...filters, search_expense: '' }, { preserveState: true });
                                        }}
                                    >
                                        Reset
                                    </Button>
                                )}
                            </form>
                        </CardHeader>
                        <CardContent className="px-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-neutral-50 dark:bg-neutral-900/60 uppercase text-neutral-500 dark:text-neutral-400 font-bold">
                                        <tr>
                                            <th className="px-6 py-3">Keperluan</th>
                                            <th className="px-6 py-3">Jumlah</th>
                                            <th className="px-6 py-3">Tanggal</th>
                                            <th className="px-6 py-3">Disetujui Oleh</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
                                        {recent_expenses.data.length > 0 ? (
                                            recent_expenses.data.map((expense) => (
                                                <tr key={expense.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/10">
                                                    <td className="px-6 py-3.5 font-semibold text-neutral-950 dark:text-neutral-50">
                                                        <div>{expense.title}</div>
                                                        {expense.description && <div className="text-[10px] text-neutral-400 font-normal">{expense.description}</div>}
                                                    </td>
                                                    <td className="px-6 py-3.5 font-bold text-rose-600 dark:text-rose-400">
                                                        {formatIDR(expense.amount)}
                                                    </td>
                                                    <td className="px-6 py-3.5">
                                                        {new Date(expense.expense_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                    </td>
                                                    <td className="px-6 py-3.5 font-medium">
                                                        {expense.approved_by_user?.name || 'Administrator'}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-10 text-center text-neutral-400">
                                                    Tidak ada riwayat pengeluaran ditemukan.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {recent_expenses.total > 8 && (
                                <div className="flex items-center justify-between border-t border-neutral-100 px-6 py-3 dark:border-neutral-800/60 mt-4">
                                    <span className="text-[10px] text-neutral-500">
                                        Total {recent_expenses.total} data
                                    </span>
                                    <div className="flex items-center gap-1">
                                        {recent_expenses.links.map((link, idx) => {
                                            if (link.url === null) return null;
                                            return (
                                                <Button
                                                    key={idx}
                                                    variant={link.active ? 'default' : 'outline'}
                                                    size="sm"
                                                    asChild
                                                    className="h-7 px-2 text-[10px]"
                                                >
                                                    <Link 
                                                        href={link.url}
                                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                                        preserveState
                                                    />
                                                </Button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

            </div>
        </>
    );
}
