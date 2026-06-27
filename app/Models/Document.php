<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

#[Fillable([
    'title',
    'document_number',
    'description',
    'document_date',
    'type',
    'notulen_meeting_date',
    'notulen_attendees',
    'notulen_notes',
    'file_path',
    'author_id',
])]
class Document extends Model
{
    use HasFactory;

    /**
     * Get the author of this document.
     */
    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}
