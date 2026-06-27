<?php

namespace App\Actions\User;

use App\Models\User;
use App\DTOs\User\UserData;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class CreateUserAction
{
    /**
     * Execute user creation.
     */
    public function execute(UserData $dto): User
    {
        return DB::transaction(function () use ($dto) {
            return User::create([
                'name' => $dto->name,
                'email' => $dto->email,
                'username' => $dto->username,
                'password' => Hash::make($dto->password),
                'role' => $dto->role,
            ]);
        });
    }
}
