<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

#[Fillable([
    'resident_id',
    'title',
    'content',
    'status',
    'response',
])]
class Complaint extends Model
{
    use HasFactory;

    public function resident()
    {
        return $this->belongsTo(Resident::class);
    }
}
