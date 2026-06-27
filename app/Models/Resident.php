<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

#[Fillable([
    'user_id',
    'property_id',
    'name',
    'nik',
    'phone',
    'status',
    'is_head_of_family',
    'family_card_number',
    'gender',
])]
class Resident extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'is_head_of_family' => 'boolean',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function property()
    {
        return $this->belongsTo(Property::class);
    }

    public function duesBills()
    {
        return $this->hasMany(DuesBill::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function complaints()
    {
        return $this->hasMany(Complaint::class);
    }
}
