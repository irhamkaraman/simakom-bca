<?php

namespace App\Http\Controllers;

use App\Services\Report\ReportCompilationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class ReportController extends Controller
{
    protected ReportCompilationService $reportService;

    /**
     * Inject Report Service.
     */
    public function __construct(ReportCompilationService $reportService)
    {
        $this->reportService = $reportService;
    }

    /**
     * Display the reports hub dashboard.
     */
    public function index()
    {
        if (in_array(auth()->user()->role, ['warga'])) {
            abort(403, 'Akses ditolak. Warga tidak diizinkan membuka pusat laporan pengurus.');
        }

        return Inertia::render('reports/index');
    }

    /**
     * Compile and display print-friendly reports.
     */
    public function print(Request $request)
    {
        if (in_array(auth()->user()->role, ['warga'])) {
            abort(403, 'Akses ditolak.');
        }

        $type = $request->input('type', 'financial');
        $startDate = $request->input('start_date', now()->startOfMonth()->toDateString());
        $endDate = $request->input('end_date', now()->endOfMonth()->toDateString());
        $status = $request->input('status');

        $data = [];
        $title = '';

        switch ($type) {
            case 'financial':
                $title = 'Laporan Keuangan & Kas RT';
                $data = $this->reportService->compileFinancialReport($startDate, $endDate);
                break;

            case 'dues':
                $title = 'Laporan Status Tagihan Iuran Warga';
                $month = $request->input('month', now()->month);
                $year = $request->input('year', now()->year);
                $data = $this->reportService->compileDuesReport($month, $year, $status);
                break;

            case 'residents':
                $title = 'Laporan Sensus Warga & Okupansi Properti';
                $data = $this->reportService->compileResidentsReport();
                break;

            case 'agendas':
                $title = 'Laporan Agenda Kegiatan & Notulen Rapat';
                $data = $this->reportService->compileAgendasReport($startDate, $endDate);
                break;

            case 'complaints':
                $title = 'Laporan Pengaduan & Tindak Lanjut Warga';
                $data = $this->reportService->compileComplaintsReport($startDate, $endDate, $status);
                break;
        }

        return view('reports.print', [
            'title' => $title,
            'type' => $type,
            'start_date' => Carbon::parse($startDate)->translatedFormat('d F Y'),
            'end_date' => Carbon::parse($endDate)->translatedFormat('d F Y'),
            'data' => $data,
            'printed_by' => auth()->user()->name,
            'printed_at' => now()->translatedFormat('d F Y H:i'),
        ]);
    }
}
