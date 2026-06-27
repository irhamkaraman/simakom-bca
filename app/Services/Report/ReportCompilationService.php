<?php

namespace App\Services\Report;

use App\Models\Payment;
use App\Models\Expense;
use App\Models\DuesBill;
use App\Models\Resident;
use App\Models\Property;
use App\Models\User;
use App\Models\Agenda;
use App\Models\Document;
use App\Models\Complaint;
use Carbon\Carbon;

class ReportCompilationService
{
    /**
     * Compile Financial Report Data.
     */
    public function compileFinancialReport(string $startDate, string $endDate): array
    {
        $pemasukan = Payment::with('resident.property')
            ->where('status', 'approved')
            ->whereBetween('payment_date', [$startDate, $endDate])
            ->orderBy('payment_date')
            ->get();

        $pengeluaran = Expense::with('approvedBy')
            ->whereBetween('expense_date', [$startDate, $endDate])
            ->orderBy('expense_date')
            ->get();

        $saldoAwal = Payment::where('status', 'approved')
            ->where('payment_date', '<', $startDate)
            ->sum('amount') - Expense::where('expense_date', '<', $startDate)->sum('amount');

        return [
            'pemasukan' => $pemasukan,
            'pengeluaran' => $pengeluaran,
            'saldo_awal' => (float) $saldoAwal,
            'total_pemasukan' => (float) $pemasukan->sum('amount'),
            'total_pengeluaran' => (float) $pengeluaran->sum('amount'),
        ];
    }

    /**
     * Compile Monthly Dues Report Data.
     */
    public function compileDuesReport(int $month, int $year, ?string $status): array
    {
        $bills = DuesBill::with('resident.property')
            ->where('month', $month)
            ->where('year', $year)
            ->when($status, function ($q) use ($status) {
                $q->where('status', $status);
            })
            ->get();

        return [
            'bills' => $bills,
            'month_name' => Carbon::create()->month($month)->translatedFormat('F'),
            'year' => $year,
            'total_tagihan' => $bills->sum('amount'),
            'total_lunas' => $bills->where('status', 'paid')->sum('amount'),
            'total_tunggakan' => $bills->where('status', 'unpaid')->sum('amount'),
        ];
    }

    /**
     * Compile Sensus/Residents Report Data.
     */
    public function compileResidentsReport(): array
    {
        $residents = Resident::with(['user', 'property'])->orderBy('name')->get();
        $properties = Property::orderBy('block')->orderBy('number')->get();
        $pengurus = User::whereIn('role', ['admin', 'bendahara', 'sekretaris', 'pimpinan'])->get();

        return [
            'residents' => $residents,
            'properties' => $properties,
            'pengurus' => $pengurus,
            'total_warga' => $residents->count(),
            'total_kk' => $residents->where('is_head_of_family', true)->count(),
            'properties_occupied' => $properties->where('status', 'occupied')->count(),
            'properties_empty' => $properties->where('status', 'empty')->count(),
            'properties_rent' => $properties->where('status', 'rent')->count(),
        ];
    }

    /**
     * Compile Agendas & Meeting Minutes Report Data.
     */
    public function compileAgendasReport(string $startDate, string $endDate): array
    {
        $agendas = Agenda::whereBetween('event_date', [Carbon::parse($startDate)->startOfDay(), Carbon::parse($endDate)->endOfDay()])
            ->orderBy('event_date')
            ->get();

        $notulens = Document::with('author')
            ->where('type', 'notulen_rapat')
            ->whereBetween('document_date', [$startDate, $endDate])
            ->orderBy('document_date')
            ->get();

        return [
            'agendas' => $agendas,
            'notulens' => $notulens,
        ];
    }

    /**
     * Compile Complaints Ticketing Report Data.
     */
    public function compileComplaintsReport(string $startDate, string $endDate, ?string $status): array
    {
        $complaints = Complaint::with('resident.property')
            ->whereBetween('created_at', [Carbon::parse($startDate)->startOfDay(), Carbon::parse($endDate)->endOfDay()])
            ->when($status, function ($q) use ($status) {
                $q->where('status', $status);
            })
            ->latest()
            ->get();

        return [
            'complaints' => $complaints,
            'total_aduan' => $complaints->count(),
            'resolved' => $complaints->where('status', 'resolved')->count(),
            'in_progress' => $complaints->where('status', 'in_progress')->count(),
            'open' => $complaints->where('status', 'open')->count(),
        ];
    }
}
