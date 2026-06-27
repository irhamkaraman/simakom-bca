<?php

namespace App\Actions\Resident;

use App\Models\Resident;
use App\Models\User;
use App\DTOs\Resident\ResidentData;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class CreateResidentAction
{
    /**
     * Create a new resident and optionally create their portal user account.
     *
     * @param ResidentData $data
     * @return Resident
     */
    public function execute(ResidentData $data): Resident
    {
        return DB::transaction(function () use ($data) {
            $userId = null;

            // Check if email or username is provided to create a user account
            if ($data->email && $data->username) {
                $user = User::create([
                    'name' => $data->name,
                    'email' => $data->email,
                    'username' => $data->username,
                    'password' => Hash::make($data->password ?? 'password'),
                    'role' => $data->role ?? 'warga',
                ]);
                $userId = $user->id;
            }

            // Create resident profile
            return Resident::create([
                'user_id' => $userId,
                'property_id' => $data->property_id,
                'name' => $data->name,
                'nik' => $data->nik,
                'phone' => $data->phone,
                'status' => $data->status,
                'is_head_of_family' => $data->is_head_of_family,
                'family_card_number' => $data->family_card_number,
                'gender' => $data->gender,
            ]);
        });
    }
}
