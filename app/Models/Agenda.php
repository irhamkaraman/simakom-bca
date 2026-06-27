<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

#[Fillable([
    'title',
    'description',
    'event_date',
    'location',
])]
class Agenda extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'event_date' => 'datetime',
        ];
    }
}
