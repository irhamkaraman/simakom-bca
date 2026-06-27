<?php

namespace App\Http\Controllers;

use App\Models\Resident;
use App\Models\Property;
use App\Http\Requests\Resident\StoreResidentRequest;
use App\Http\Requests\Resident\UpdateResidentRequest;
use App\DTOs\Resident\ResidentData;
use App\Actions\Resident\CreateResidentAction;
use App\Actions\Resident\UpdateResidentAction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ResidentController extends Controller
{
    /**
     * Display a listing of the residents.
     */
    public function index(Request $request)
    {
        $query = Resident::with(['user', 'property']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('nik', 'like', "%{$search}%")
                  ->orWhere('family_card_number', 'like', "%{$search}%");
            });
        }

        if ($request->filled('block')) {
            $block = $request->input('block');
            $query->whereHas('property', function ($q) use ($block) {
                $q->where('block', $block);
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $residents = $query->latest()->paginate(10)->withQueryString();

        $blocks = Property::distinct()->pluck('block')->filter()->values();

        return Inertia::render('residents/index', [
            'residents' => $residents,
            'filters' => $request->only(['search', 'block', 'status']),
            'blocks' => $blocks,
        ]);
    }

    /**
     * Show the form for creating a new resident.
     */
    public function create()
    {
        $properties = Property::orderBy('block')->orderBy('number')->get();

        return Inertia::render('residents/create', [
            'properties' => $properties,
        ]);
    }

    /**
     * Store a newly created resident in storage.
     */
    public function store(StoreResidentRequest $request, CreateResidentAction $action)
    {
        $dto = new ResidentData(
            name: $request->input('name'),
            nik: $request->input('nik'),
            phone: $request->input('phone'),
            status: $request->input('status', 'aktif'),
            is_head_of_family: (bool) $request->input('is_head_of_family'),
            family_card_number: $request->input('family_card_number'),
            gender: $request->input('gender'),
            property_id: $request->filled('property_id') ? (int) $request->input('property_id') : null,
            email: $request->input('email'),
            username: $request->input('username'),
            password: $request->input('password'),
            role: $request->input('role', 'warga')
        );

        $action->execute($dto);

        return redirect()->route('residents.index')
            ->with('success', 'Data warga berhasil ditambahkan.');
    }

    /**
     * Show the form for editing the specified resident.
     */
    public function edit(Resident $resident)
    {
        $resident->load(['user', 'property']);
        $properties = Property::orderBy('block')->orderBy('number')->get();

        return Inertia::render('residents/edit', [
            'resident' => $resident,
            'properties' => $properties,
        ]);
    }

    /**
     * Update the specified resident in storage.
     */
    public function update(UpdateResidentRequest $request, Resident $resident, UpdateResidentAction $action)
    {
        $dto = new ResidentData(
            name: $request->input('name'),
            nik: $request->input('nik'),
            phone: $request->input('phone'),
            status: $request->input('status'),
            is_head_of_family: (bool) $request->input('is_head_of_family'),
            family_card_number: $request->input('family_card_number'),
            gender: $request->input('gender'),
            property_id: $request->filled('property_id') ? (int) $request->input('property_id') : null,
            email: $request->input('email'),
            username: $request->input('username'),
            password: $request->input('password'),
            role: $request->input('role')
        );

        $action->execute($resident, $dto);

        return redirect()->route('residents.index')
            ->with('success', 'Data warga berhasil diperbarui.');
    }

    /**
     * Remove the specified resident from storage.
     */
    public function destroy(Resident $resident)
    {
        DB::transaction(function () use ($resident) {
            $user = $resident->user;
            $resident->delete();
            if ($user) {
                $user->delete();
            }
        });

        return redirect()->route('residents.index')
            ->with('success', 'Data warga berhasil dihapus.');
    }
}
