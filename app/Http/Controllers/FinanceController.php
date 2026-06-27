<?php

namespace App\Http\Controllers;

use App\Events\PaymentRejected;
use App\Models\Payment;
use App\Models\DuesBill;
use App\Models\Expense;
use App\Models\Resident;
use App\Actions\Finance\ProcessPaymentAction;
use App\Actions\Finance\RecordExpenseAction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class FinanceController extends Controller
{
    /**
     * Display the financial dashboard based on user role.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        
        if ($user->role === 'warga') {
            $resident = Resident::with('property')->where('user_id', $user->id)->first();
            
            if (!$resident) {
                return Inertia::render('finance/index', [
                    'warga_data' => null,
                    'error' => 'Profil kependudukan warga Anda belum terdaftar oleh admin.',
                ]);
            }

            $unpaidBills = DuesBill::where('resident_id', $resident->id)
                ->where('status', 'unpaid')
                ->orderBy('year', 'asc')
                ->orderBy('month', 'asc')
                ->get();

            $personalHistory = DuesBill::with(['payments' => function($q) {
                    $q->latest();
                }])
                ->where('resident_id', $resident->id)
                ->orderBy('year', 'desc')
                ->orderBy('month', 'desc')
                ->paginate(10);

            return Inertia::render('finance/index', [
                'warga_data' => [
                    'resident' => $resident,
                    'unpaid_bills' => $unpaidBills,
                    'personal_history' => $personalHistory,
                ]
            ]);
        }

        $totalPemasukan = Payment::where('status', 'approved')->sum('amount');
        $totalPengeluaran = Expense::sum('amount');
        $saldoKas = $totalPemasukan - $totalPengeluaran;

        $paymentsQuery = Payment::with('resident.property')->latest();
        if ($request->filled('search_payment')) {
            $searchPayment = $request->input('search_payment');
            $paymentsQuery->whereHas('resident', function ($q) use ($searchPayment) {
                $q->where('name', 'like', "%{$searchPayment}%");
            });
        }
        $recentPayments = $paymentsQuery->paginate(8, ['*'], 'page_payment')->withQueryString();

        $expensesQuery = Expense::with('approvedBy')->latest();
        if ($request->filled('search_expense')) {
            $searchExpense = $request->input('search_expense');
            $expensesQuery->where(function($q) use ($searchExpense) {
                $q->where('title', 'like', "%{$searchExpense}%")
                  ->orWhere('description', 'like', "%{$searchExpense}%");
            });
        }
        $recentExpenses = $expensesQuery->paginate(8, ['*'], 'page_expense')->withQueryString();

        $chartData = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $month = $date->month;
            $year = $date->year;
            $monthName = $date->translatedFormat('F');

            $pemasukanBulan = Payment::where('status', 'approved')
                ->whereMonth('payment_date', $month)
                ->whereYear('payment_date', $year)
                ->sum('amount');

            $pengeluaranBulan = Expense::whereMonth('expense_date', $month)
                ->whereYear('expense_date', $year)
                ->sum('amount');

            $chartData[] = [
                'name' => $monthName,
                'Pemasukan' => (float) $pemasukanBulan,
                'Pengeluaran' => (float) $pengeluaranBulan,
            ];
        }

        $residents = Resident::select('id', 'name')->orderBy('name')->get();

        return Inertia::render('finance/index', [
            'metrics' => [
                'total_pemasukan' => (float) $totalPemasukan,
                'total_pengeluaran' => (float) $totalPengeluaran,
                'saldo_kas' => (float) $saldoKas,
            ],
            'recent_payments' => $recentPayments,
            'recent_expenses' => $recentExpenses,
            'chart_data' => $chartData,
            'residents' => $residents,
            'filters' => $request->only(['search_payment', 'search_expense']),
        ]);
    }

    /**
     * Display dues bills ledger (Admin, Bendahara, Pimpinan RT only).
     */
    public function dues(Request $request)
    {
        $user = Auth::user();
        if (in_array($user->role, ['warga', 'sekretaris'])) {
            abort(403, 'Akses ditolak. Peran Anda tidak memiliki kewenangan membuka ledger keuangan.');
        }

        $query = DuesBill::with(['resident.property', 'payments']);

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('month')) {
            $query->where('month', $request->input('month'));
        }

        if ($request->filled('year')) {
            $query->where('year', $request->input('year'));
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->whereHas('resident', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%");
            });
        }

        $duesBills = $query->orderBy('year', 'desc')
            ->orderBy('month', 'desc')
            ->paginate(15)
            ->withQueryString();

        $residents = Resident::orderBy('name')->get();

        return Inertia::render('finance/dues', [
            'dues_bills' => $duesBills,
            'residents' => $residents,
            'filters' => $request->only(['status', 'month', 'year', 'search']),
        ]);
    }

    /**
     * Record a new manual resident payment or log a pending transaction.
     */
    public function storePayment(Request $request, ProcessPaymentAction $action)
    {
        $user = Auth::user();
        
        if ($user->role === 'warga') {
            $request->validate([
                'dues_bill_id' => ['required', 'exists:dues_bills,id'],
                'resident_id' => ['required', 'exists:residents,id'],
                'amount' => ['required', 'numeric', 'min:0'],
                'payment_date' => ['required', 'date'],
                'payment_method' => ['required', 'string', 'in:transfer'],
            ]);
            
            $data = $request->all();
            $data['status'] = 'pending';
        } else {
            if (!in_array($user->role, ['admin', 'bendahara'])) {
                abort(403, 'Aksi ditolak. Hanya Admin atau Bendahara yang dapat mencatat penerimaan keuangan.');
            }

            $request->validate([
                'dues_bill_id' => ['nullable', 'exists:dues_bills,id'],
                'resident_id' => ['required', 'exists:residents,id'],
                'amount' => ['required', 'numeric', 'min:0'],
                'payment_date' => ['required', 'date'],
                'payment_method' => ['required', 'string', 'in:transfer,cash'],
                'status' => ['required', 'string', 'in:pending,approved'],
                'notes' => ['nullable', 'string'],
            ]);
            $data = $request->all();
        }

        $action->execute($data);

        return redirect()->back()->with('success', 'Transaksi pembayaran berhasil dicatat.');
    }

    /**
     * Record a new operational expense (Admin/Bendahara only).
     */
    public function storeExpense(Request $request, RecordExpenseAction $action)
    {
        $user = Auth::user();
        if (!in_array($user->role, ['admin', 'bendahara'])) {
            abort(403, 'Aksi ditolak. Hanya Admin atau Bendahara yang dapat mencatat pengeluaran.');
        }

        $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'min:0'],
            'description' => ['nullable', 'string'],
            'expense_date' => ['required', 'date'],
        ]);

        $data = $request->all();
        $data['approved_by'] = Auth::id();

        $action->execute($data);

        return redirect()->back()->with('success', 'Transaksi pengeluaran berhasil dicatat.');
    }

    /**
     * Approve a pending payment (Admin/Bendahara only).
     */
    public function approvePayment(Payment $payment)
    {
        $user = Auth::user();
        if (!in_array($user->role, ['admin', 'bendahara'])) {
            abort(403, 'Aksi ditolak. Hanya Admin atau Bendahara yang dapat menyetujui transfer.');
        }

        $payment->update(['status' => 'approved']);

        event(new \App\Events\PaymentApproved($payment));

        return redirect()->back()->with('success', 'Pembayaran iuran warga berhasil disetujui.');
    }

    /**
     * Reject a pending payment (Admin/Bendahara only).
     */
    public function rejectPayment(Payment $payment)
    {
        $user = Auth::user();
        if (!in_array($user->role, ['admin', 'bendahara'])) {
            abort(403, 'Aksi ditolak. Hanya Admin atau Bendahara yang dapat menolak transfer.');
        }

        $payment->update(['status' => 'rejected']);

        event(new PaymentRejected($payment));

        return redirect()->back()->with('success', 'Pembayaran iuran warga ditolak.');
    }

    /**
     * Generate monthly dues bills mass generator (Admin/Bendahara only).
     */
    public function generateDues(Request $request)
    {
        $user = Auth::user();
        if (!in_array($user->role, ['admin', 'bendahara'])) {
            abort(403, 'Aksi ditolak. Hanya Admin atau Bendahara yang dapat men-generate tagihan.');
        }

        $request->validate([
            'month' => ['required', 'integer', 'min:1', 'max:12'],
            'year' => ['required', 'integer', 'min:2020', 'max:2030'],
            'amount' => ['required', 'numeric', 'min:0'],
        ]);

        $month = $request->input('month');
        $year = $request->input('year');
        $amount = $request->input('amount');

        $residents = Resident::all();
        $createdCount = 0;

        foreach ($residents as $resident) {
            $exists = DuesBill::where('resident_id', $resident->id)
                ->where('month', $month)
                ->where('year', $year)
                ->exists();

            if (!$exists) {
                DuesBill::create([
                    'resident_id' => $resident->id,
                    'amount' => $amount,
                    'month' => $month,
                    'year' => $year,
                    'status' => 'unpaid',
                ]);
                $createdCount++;
            }
        }

        return redirect()->back()->with('success', "Berhasil men-generate {$createdCount} tagihan iuran baru untuk periode " . $month . "/" . $year . ".");
    }
}
