<?php

namespace App\Http\Controllers;

use App\Models\Resident;
use App\Models\Property;
use App\Models\Payment;
use App\Models\Expense;
use App\Models\Complaint;
use App\Models\Agenda;
use App\Models\Announcement;
use App\Models\DuesBill;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /**
     * Handle the dashboard view and aggregate stats based on roles.
     */
    public function __invoke()
    {
        $user = Auth::user();
        
        // 1. General Community Stats (Publicly audit-ready)
        $residentsCount = Resident::where('status', 'aktif')->count();
        $propertiesCount = Property::count();
        $occupiedProperties = Property::whereIn('status', ['occupied', 'rent'])->count();
        $occupancyRate = $propertiesCount > 0 ? round(($occupiedProperties / $propertiesCount) * 100) : 0;
        
        $totalPemasukan = Payment::where('status', 'approved')->sum('amount');
        $totalPengeluaran = Expense::sum('amount');
        $saldoKas = $totalPemasukan - $totalPengeluaran;

        $pendingPaymentsCount = Payment::where('status', 'pending')->count();
        $openComplaintsCount = Complaint::where('status', 'open')->count();

        // 2. Upcoming events and recent announcements
        $upcomingAgendas = Agenda::where('event_date', '>=', Carbon::now())
            ->orderBy('event_date', 'asc')
            ->limit(3)
            ->get();

        $recentAnnouncements = Announcement::with('author')
            ->latest()
            ->limit(3)
            ->get();

        // 3. User Role-Specific Scope Data
        $roleData = [];
        if ($user->role === 'warga') {
            $residentProfile = Resident::with('property')
                ->where('user_id', $user->id)
                ->first();

            if ($residentProfile) {
                $unpaidBills = DuesBill::where('resident_id', $residentProfile->id)
                    ->where('status', 'unpaid')
                    ->get();

                $roleData = [
                    'resident_id' => $residentProfile->id,
                    'property' => $residentProfile->property,
                    'unpaid_bills_count' => $unpaidBills->count(),
                    'unpaid_bills' => $unpaidBills,
                    'complaints_count' => Complaint::where('resident_id', $residentProfile->id)->count(),
                ];
            }
        }

        return Inertia::render('dashboard', [
            'stats' => [
                'residents_count' => $residentsCount,
                'properties_count' => $propertiesCount,
                'occupied_properties' => $occupiedProperties,
                'occupancy_rate' => $occupancyRate,
                'saldo_kas' => (float) $saldoKas,
                'pending_payments_count' => $pendingPaymentsCount,
                'open_complaints_count' => $openComplaintsCount,
            ],
            'upcoming_agendas' => $upcomingAgendas,
            'recent_announcements' => $recentAnnouncements,
            'role_data' => $roleData,
        ]);
    }
}
