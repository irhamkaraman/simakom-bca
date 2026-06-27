<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\Agenda;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class AnnouncementController extends Controller
{
    /**
     * Display announcements and agendas.
     */
    public function index(Request $request)
    {
        $announcements = Announcement::with('author')
            ->latest()
            ->paginate(5, ['*'], 'announcements_page')
            ->withQueryString();

        $agendas = Agenda::latest()
            ->paginate(5, ['*'], 'agendas_page')
            ->withQueryString();

        return Inertia::render('announcements/index', [
            'announcements' => $announcements,
            'agendas' => $agendas,
        ]);
    }

    /**
     * Store a new announcement.
     */
    public function storeAnnouncement(Request $request)
    {
        $user = Auth::user();
        if (!in_array($user->role, ['admin', 'sekretaris'])) {
            abort(403, 'Aksi ditolak. Hanya Admin atau Sekretaris yang dapat menerbitkan pengumuman.');
        }

        $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
            'image_path' => ['nullable', 'string'],
        ]);

        Announcement::create([
            'title' => $request->input('title'),
            'content' => $request->input('content'),
            'image_path' => $request->input('image_path'),
            'author_id' => $user->id,
        ]);

        return redirect()->back()->with('success', 'Pengumuman baru berhasil diterbitkan.');
    }

    /**
     * Store a new agenda.
     */
    public function storeAgenda(Request $request)
    {
        $user = Auth::user();
        if (!in_array($user->role, ['admin', 'sekretaris'])) {
            abort(403, 'Aksi ditolak. Hanya Admin atau Sekretaris yang dapat menjadwalkan agenda.');
        }

        $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'event_date' => ['required', 'date'],
            'location' => ['required', 'string', 'max:255'],
        ]);

        Agenda::create([
            'title' => $request->input('title'),
            'description' => $request->input('description'),
            'event_date' => $request->input('event_date'),
            'location' => $request->input('location'),
        ]);

        return redirect()->back()->with('success', 'Agenda kegiatan berhasil ditambahkan.');
    }

    /**
     * Delete an announcement.
     */
    public function destroyAnnouncement(Announcement $announcement)
    {
        $user = Auth::user();
        if (!in_array($user->role, ['admin', 'sekretaris'])) {
            abort(403, 'Hanya Admin atau Sekretaris yang dapat menghapus pengumuman.');
        }

        $announcement->delete();

        return redirect()->back()->with('success', 'Pengumuman berhasil dihapus.');
    }

    /**
     * Delete an agenda.
     */
    public function destroyAgenda(Agenda $agenda)
    {
        $user = Auth::user();
        if (!in_array($user->role, ['admin', 'sekretaris'])) {
            abort(403, 'Hanya Admin atau Sekretaris yang dapat menghapus agenda.');
        }

        $agenda->delete();

        return redirect()->back()->with('success', 'Agenda berhasil dihapus.');
    }
}
