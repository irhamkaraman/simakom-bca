import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { 
    FileText, 
    Printer, 
    Coins, 
    Users, 
    Calendar, 
    MessageSquare, 
    Download,
    TrendingUp,
    Clock,
    FileSpreadsheet
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { toast } from 'sonner';

type ReportType = 'financial' | 'dues' | 'residents' | 'agendas' | 'complaints';

export default function ReportsHub() {
    const [selectedType, setSelectedType] = useState<ReportType>('financial');
    
    // Dates for financial, agendas, complaints
    const [startDate, setStartDate] = useState(
        new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
    );
    const [endDate, setEndDate] = useState(
        new Date().toISOString().split('T')[0]
    );

    // Month / Year / Status for dues
    const [month, setMonth] = useState((new Date().getMonth() + 1).toString());
    const [year, setYear] = useState(new Date().getFullYear().toString());
    const [duesStatus, setDuesStatus] = useState('');

    const reportCards = [
        {
            id: 'financial' as ReportType,
            title: 'Laporan Keuangan Kas RT',
            description: 'Merekap pemasukan iuran, pengeluaran operasional, dan menghitung total saldo kas bersih.',
            icon: Coins,
            color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20'
        },
        {
            id: 'dues' as ReportType,
            title: 'Laporan Status Iuran Bulanan',
            description: 'Melacak realisasi pembayaran wajib warga bulanan, daftar lunas, pending transfer, dan tunggakan.',
            icon: FileSpreadsheet,
            color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/20'
        },
        {
            id: 'residents' as ReportType,
            title: 'Laporan Sensus Warga & Properti',
            description: 'Sensus data kependudukan per kepala keluarga (KK) dan pemetaan unit okupansi rumah (milik/kontrak).',
            icon: Users,
            color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20'
        },
        {
            id: 'agendas' as ReportType,
            title: 'Laporan Agenda & Notulen Rapat',
            description: 'Daftar risalah rapat koordinasi warga perumahan beserta daftar hadir dan butir keputusan rapat.',
            icon: Calendar,
            color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20'
        },
        {
            id: 'complaints' as ReportType,
            title: 'Laporan Pengaduan Warga',
            description: 'Merekap seluruh keluhan masuk, status pengerjaan pengurus, serta catatan tindak lanjut keluhan.',
            icon: MessageSquare,
            color: 'text-red-500 bg-red-50 dark:bg-red-950/20'
        }
    ];

    const handlePrint = () => {
        let printUrl = `/reports/print?type=${selectedType}`;

        if (selectedType === 'dues') {
            printUrl += `&month=${month}&year=${year}`;
            if (duesStatus) {
                printUrl += `&status=${duesStatus}`;
            }
        } else if (selectedType === 'residents') {
            // Sensus reports do not require specific date filters since they show live sensus data
        } else {
            if (!startDate || !endDate) {
                toast.error('Mohon tentukan batas rentang tanggal laporan.');
                return;
            }
            printUrl += `&start_date=${startDate}&end_date=${endDate}`;
        }

        toast.info('Menyiapkan dokumen pratinjau resmi...');
        window.open(printUrl, '_blank');
    };

    return (
        <>
            <Head title="Pusat Cetak Laporan Keuangan & Kegiatan" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
                        Pusat Laporan & Ekspor PDF
                    </h1>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        Buat dokumen pertanggungjawaban kepengurusan RT, ekspor berkas keuangan berformat A4, sensus warga, dan agenda kegiatan komunitas.
                    </p>
                </div>

                {/* Main Hub Split Screen */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    
                    {/* Left: Report Types Choice */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {reportCards.map((rc) => (
                                <Card 
                                    key={rc.id}
                                    onClick={() => setSelectedType(rc.id)}
                                    className={`cursor-pointer transition-all border-neutral-200/60 shadow-xs hover:shadow-md ${
                                        selectedType === rc.id 
                                            ? 'ring-2 ring-blue-500 border-blue-200 bg-blue-50/5 dark:bg-blue-950/5' 
                                            : 'hover:border-neutral-300'
                                    }`}
                                >
                                    <CardContent className="pt-6 flex gap-4">
                                        <div className={`flex size-12 shrink-0 items-center justify-center rounded-full ${rc.color}`}>
                                            <rc.icon className="size-5" />
                                        </div>
                                        <div className="space-y-1">
                                            <h3 className="font-extrabold text-neutral-900 dark:text-white text-base">
                                                {rc.title}
                                            </h3>
                                            <p className="text-xs text-neutral-400 leading-relaxed">
                                                {rc.description}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Right: Selected Report Configurations */}
                    <div className="lg:col-span-1">
                        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800 h-full flex flex-col justify-between">
                            <CardHeader className="border-b border-neutral-100 dark:border-neutral-800 pb-4">
                                <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400">Konfigurasi Berkas Resmi</span>
                                <CardTitle className="text-lg font-extrabold text-neutral-900 dark:text-neutral-50 flex items-center gap-1.5 pt-1">
                                    <FileText className="size-4.5 text-blue-600" />
                                    Filter & Parameter Cetak
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Pilih batasan parameter di bawah sebelum mengekspor berkas ke PDF/Printer.
                                </CardDescription>
                            </CardHeader>
                            
                            <CardContent className="pt-6 space-y-5 flex-1">
                                {/* PARAMETERS: DUES BILLS */}
                                {selectedType === 'dues' && (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="month" className="text-xs font-semibold">Periode Bulan</Label>
                                                <SearchableSelect
                                                    options={[1,2,3,4,5,6,7,8,9,10,11,12].map(m => ({
                                                        value: String(m),
                                                        label: new Date(0, m - 1).toLocaleDateString('id-ID', { month: 'long' }),
                                                    }))}
                                                    value={month}
                                                    onChange={(val) => setMonth(val)}
                                                    placeholder="Pilih bulan..."
                                                    searchPlaceholder="Cari bulan..."
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label htmlFor="year" className="text-xs font-semibold">Tahun</Label>
                                                <Input 
                                                    id="year" 
                                                    type="number"
                                                    value={year} 
                                                    onChange={(e) => setYear(e.target.value)} 
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="dues_status" className="text-xs font-semibold">Penyaringan Status</Label>
                                            <SearchableSelect
                                                options={[
                                                    { value: '', label: 'Tampilkan Semua Status' },
                                                    { value: 'paid', label: 'Lunas (Paid)' },
                                                    { value: 'unpaid', label: 'Belum Lunas (Unpaid)' },
                                                    { value: 'pending', label: 'Menunggu Konfirmasi (Pending)' },
                                                ]}
                                                value={duesStatus}
                                                onChange={(val) => setDuesStatus(val)}
                                                placeholder="Tampilkan Semua Status"
                                                searchPlaceholder="Cari status..."
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* PARAMETERS: DATES RANGE (Financial, Agendas, Complaints) */}
                                {selectedType !== 'dues' && selectedType !== 'residents' && (
                                    <div className="space-y-4">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="start_date" className="text-xs font-semibold">Mulai Tanggal</Label>
                                            <Input 
                                                id="start_date" 
                                                type="date"
                                                value={startDate} 
                                                onChange={(e) => setStartDate(e.target.value)} 
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label htmlFor="end_date" className="text-xs font-semibold">Sampai Tanggal</Label>
                                            <Input 
                                                id="end_date" 
                                                type="date"
                                                value={endDate} 
                                                onChange={(e) => setEndDate(e.target.value)} 
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* PARAMETERS: RESIDENTS (SENSUS) */}
                                {selectedType === 'residents' && (
                                    <div className="border border-indigo-100 bg-indigo-50/10 p-4 rounded-sm dark:border-indigo-950/20 text-xs text-indigo-700 leading-relaxed">
                                        <strong>Laporan Sensus Live:</strong><br />
                                        Laporan kependudukan memuat sensus mutakhir warga perumahan, struktur Kepala Keluarga (KK), okupansi unit rumah terisi/kosong, dan daftar data pengurus aktif per saat ini. Tidak memerlukan filter tanggal.
                                    </div>
                                )}
                            </CardContent>

                            <div className="p-6 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/10">
                                <Button 
                                    onClick={handlePrint}
                                    className="w-full bg-blue-600 text-white hover:bg-blue-700 font-extrabold text-sm py-5 shadow-md flex items-center justify-center gap-2"
                                >
                                    <Printer className="size-4" />
                                    Cetak Pratinjau / Ekspor PDF
                                </Button>
                            </div>
                        </Card>
                    </div>

                </div>

            </div>
        </>
    );
}
