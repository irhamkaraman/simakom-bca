<?php

namespace App\Actions\Document;

use App\Models\Document;
use App\DTOs\Document\DocumentData;
use Illuminate\Support\Facades\DB;

class CreateDocumentAction
{
    /**
     * Execute document/minutes creation.
     */
    public function execute(DocumentData $dto): Document
    {
        return DB::transaction(function () use ($dto) {
            return Document::create([
                'title' => $dto->title,
                'document_number' => $dto->document_number,
                'description' => $dto->description,
                'document_date' => $dto->document_date,
                'type' => $dto->type,
                'notulen_meeting_date' => $dto->notulen_meeting_date,
                'notulen_attendees' => $dto->notulen_attendees,
                'notulen_notes' => $dto->notulen_notes,
                'file_path' => $dto->file_path,
                'author_id' => $dto->author_id,
            ]);
        });
    }
}
