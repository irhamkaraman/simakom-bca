<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Http\Requests\Role\UpdateRoleRequest;
use App\DTOs\Role\RoleData;
use App\Actions\Role\UpdateRoleAction;
use Inertia\Inertia;

class RoleController extends Controller
{
    /**
     * Display a listing of the roles.
     */
    public function index()
    {
        if (auth()->user()->role !== 'admin') {
            abort(403, 'Akses ditolak.');
        }

        $roles = Role::withCount('users')->get();

        return Inertia::render('admin/roles/index', [
            'roles' => $roles,
        ]);
    }

    /**
     * Update the specified role in storage.
     */
    public function update(UpdateRoleRequest $request, Role $role, UpdateRoleAction $action)
    {
        $dto = RoleData::fromArray($request->validated());
        $action->execute($role, $dto);

        return redirect()->route('admin.roles.index')
            ->with('success', 'Detail role berhasil diperbarui.');
    }
}
