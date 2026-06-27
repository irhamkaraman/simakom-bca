<?php

namespace App\Http\Controllers;

use App\Models\Complaint;
use App\Models\Resident;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ComplaintController extends Controller
{
    /**
     * Display a listing of complaints.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        $query = Complaint::with('resident');

        if ($user->role === 'warga') {
            $resident = $user->resident;
            
            if (!$resident) {
                return Inertia::render('complaints/index', [
                    'complaints' => [],
                    'error' => 'Profil warga tidak ditemukan. Hubungi pengurus untuk mendaftarkan akun Anda.',
                ]);
            }
            
            $query->where('resident_id', $resident->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('content', 'like', "%{$search}%");
            });
        }

        $complaints = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render('complaints/index', [
            'complaints' => $complaints,
            'filters' => $request->only(['status', 'search']),
        ]);
    }

    /**
     * Store a newly created complaint.
     */
    public function store(Request $request)
    {
        $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
        ]);

        $user = Auth::user();
        $resident = $user->resident;

        if (!$resident) {
            return redirect()->back()->with('error', 'Gagal mengajukan pengaduan. Profil warga tidak ditemukan.');
        }

        Complaint::create([
            'resident_id' => $resident->id,
            'title' => $request->input('title'),
            'content' => $request->input('content'),
            'status' => 'open',
        ]);

        return redirect()->route('complaints.index')
            ->with('success', 'Pengaduan berhasil dikirim. Pengurus akan segera meninjau laporan Anda.');
    }

    /**
     * Update the response/status of a complaint (Admin/Sekretaris/Pimpinan only).
     */
    public function updateStatus(Request $request, Complaint $complaint)
    {
        $request->validate([
            'status' => ['required', 'string', 'in:open,in_progress,resolved'],
            'response' => ['nullable', 'string'],
        ]);

        $user = Auth::user();
        
        if ($user->role === 'warga') {
            abort(403, 'Aksi ini tidak diizinkan untuk peran warga.');
        }

        $complaint->update([
            'status' => $request->input('status'),
            'response' => $request->input('response'),
        ]);

        return redirect()->back()
            ->with('success', 'Status pengaduan berhasil diperbarui.');
    }

    /**
     * Remove the specified complaint.
     */
    public function destroy(Complaint $complaint)
    {
        $user = Auth::user();

        if ($user->role === 'warga') {
            $resident = $user->resident;
            if (!$resident || $complaint->resident_id !== $resident->id) {
                abort(403, 'Anda tidak diizinkan menghapus pengaduan ini.');
            }
            if ($complaint->status !== 'open') {
                return redirect()->back()->with('error', 'Tidak bisa menghapus pengaduan yang sedang diproses atau sudah selesai.');
            }
        }

        $complaint->delete();

        return redirect()->route('complaints.index')
            ->with('success', 'Pengaduan berhasil dihapus.');
    }
}
