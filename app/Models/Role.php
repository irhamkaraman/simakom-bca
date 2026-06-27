<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

#[Fillable([
    'name',
    'display_name',
    'description',
])]
class Role extends Model
{
    use HasFactory;

    /**
     * Get users holding this role.
     */
    public function users()
    {
        return $this->hasMany(User::class, 'role', 'name');
    }
}
