<?php

namespace App\Actions\User;

use App\Models\User;
use Illuminate\Support\Facades\DB;

class DeleteUserAction
{
    /**
     * Execute user delete, nullifying resident relationships.
     */
    public function execute(User $user): void
    {
        DB::transaction(function () use ($user) {
            if ($user->resident) {
                $user->resident->update(['user_id' => null]);
            }
            $user->delete();
        });
    }
}
