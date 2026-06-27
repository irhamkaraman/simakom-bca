<?php

namespace App\Actions\Role;

use App\Models\Role;
use App\DTOs\Role\RoleData;
use Illuminate\Support\Facades\DB;

class UpdateRoleAction
{
    /**
     * Execute role update.
     */
    public function execute(Role $role, RoleData $dto): Role
    {
        return DB::transaction(function () use ($role, $dto) {
            $role->update([
                'display_name' => $dto->display_name,
                'description' => $dto->description,
            ]);
            return $role;
        });
    }
}
