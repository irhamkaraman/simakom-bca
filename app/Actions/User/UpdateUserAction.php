<?php

namespace App\Actions\User;

use App\Models\User;
use App\DTOs\User\UserData;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class UpdateUserAction
{
    /**
     * Execute user update.
     */
    public function execute(User $user, UserData $dto): User
    {
        return DB::transaction(function () use ($user, $dto) {
            $data = [
                'name' => $dto->name,
                'email' => $dto->email,
                'username' => $dto->username,
                'role' => $dto->role,
            ];

            if ($dto->password) {
                $data['password'] = Hash::make($dto->password);
            }

            $user->update($data);
            return $user;
        });
    }
}
