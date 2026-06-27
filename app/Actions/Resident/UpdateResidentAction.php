<?php

namespace App\Actions\Resident;

use App\Models\Resident;
use App\Models\User;
use App\DTOs\Resident\ResidentData;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UpdateResidentAction
{
    /**
     * Update an existing resident and their associated portal user account.
     *
     * @param Resident $resident
     * @param ResidentData $data
     * @return Resident
     */
    public function execute(Resident $resident, ResidentData $data): Resident
    {
        return DB::transaction(function () use ($resident, $data) {
            // 1. Handle User account creation or update
            if ($data->email && $data->username) {
                if ($resident->user) {
                    // Update existing user account
                    $userData = [
                        'name' => $data->name,
                        'email' => $data->email,
                        'username' => $data->username,
                        'role' => $data->role ?? $resident->user->role,
                    ];
                    
                    if ($data->password) {
                        $userData['password'] = Hash::make($data->password);
                    }
                    
                    $resident->user->update($userData);
                } else {
                    // Create new user account for existing resident
                    $user = User::create([
                        'name' => $data->name,
                        'email' => $data->email,
                        'username' => $data->username,
                        'password' => Hash::make($data->password ?? 'password'),
                        'role' => $data->role ?? 'warga',
                    ]);
                    $resident->user_id = $user->id;
                }
            }

            // 2. Update resident profile
            $resident->update([
                'property_id' => $data->property_id,
                'name' => $data->name,
                'nik' => $data->nik,
                'phone' => $data->phone,
                'status' => $data->status,
                'is_head_of_family' => $data->is_head_of_family,
                'family_card_number' => $data->family_card_number,
                'gender' => $data->gender,
            ]);

            return $resident;
        });
    }
}
