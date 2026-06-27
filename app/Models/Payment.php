<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

#[Fillable([
    'dues_bill_id',
    'resident_id',
    'amount',
    'payment_date',
    'payment_method',
    'status',
    'receipt_path',
    'notes',
])]
class Payment extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'payment_date' => 'date',
        ];
    }

    public function duesBill()
    {
        return $this->belongsTo(DuesBill::class);
    }

    public function resident()
    {
        return $this->belongsTo(Resident::class);
    }
}
