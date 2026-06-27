<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

#[Fillable([
    'block',
    'number',
    'status',
    'owner_name',
    'owner_phone',
    'electricity_meter',
    'water_meter',
    'surface_area',
    'building_area',
    'notes',
])]
class Property extends Model
{
    use HasFactory;

    public function residents()
    {
        return $this->hasMany(Resident::class);
    }
}
