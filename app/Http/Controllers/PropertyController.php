<?php

namespace App\Http\Controllers;

use App\Models\Property;
use App\Http\Requests\Property\StorePropertyRequest;
use App\Http\Requests\Property\UpdatePropertyRequest;
use App\DTOs\Property\PropertyData;
use App\Actions\Property\CreatePropertyAction;
use App\Actions\Property\UpdatePropertyAction;
use App\Actions\Property\DeletePropertyAction;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PropertyController extends Controller
{
    /**
     * Display a listing of the properties.
     */
    public function index(Request $request)
    {
        if (!in_array(auth()->user()->role, ['admin', 'sekretaris', 'pimpinan'])) {
            abort(403, 'Akses ditolak.');
        }

        $query = Property::query();

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('block', 'like', "%{$search}%")
                  ->orWhere('number', 'like', "%{$search}%")
                  ->orWhere('owner_name', 'like', "%{$search}%");
            });
        }

        if ($request->filled('block')) {
            $query->where('block', $request->input('block'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $properties = $query->orderBy('block')->orderBy('number')->paginate(10)->withQueryString();
        $blocks = Property::distinct()->pluck('block')->filter()->values();

        return Inertia::render('properties/index', [
            'properties' => $properties,
            'blocks' => $blocks,
            'filters' => $request->only(['search', 'block', 'status']),
        ]);
    }

    /**
     * Store a newly created property in storage.
     */
    public function store(StorePropertyRequest $request, CreatePropertyAction $action)
    {
        $exists = Property::where('block', $request->input('block'))
            ->where('number', $request->input('number'))
            ->exists();

        if ($exists) {
            return redirect()->back()->withErrors(['number' => 'Nomor unit rumah pada blok tersebut sudah terdaftar.']);
        }

        $dto = PropertyData::fromArray($request->validated());
        $action->execute($dto);

        return redirect()->route('properties.index')
            ->with('success', 'Unit rumah baru berhasil ditambahkan.');
    }

    /**
     * Update the specified property in storage.
     */
    public function update(UpdatePropertyRequest $request, Property $property, UpdatePropertyAction $action)
    {
        $exists = Property::where('block', $request->input('block'))
            ->where('number', $request->input('number'))
            ->where('id', '!=', $property->id)
            ->exists();

        if ($exists) {
            return redirect()->back()->withErrors(['number' => 'Nomor unit rumah pada blok tersebut sudah terdaftar.']);
        }

        $dto = PropertyData::fromArray($request->validated());
        $action->execute($property, $dto);

        return redirect()->route('properties.index')
            ->with('success', 'Data unit rumah berhasil diperbarui.');
    }

    /**
     * Remove the specified property from storage.
     */
    public function destroy(Property $property, DeletePropertyAction $action)
    {
        $action->execute($property);

        return redirect()->route('properties.index')
            ->with('success', 'Unit rumah berhasil dihapus dari data master.');
    }
}
