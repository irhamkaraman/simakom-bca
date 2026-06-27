<?php

namespace App\Actions\Document;

use App\Models\Document;
use App\DTOs\Document\DocumentData;
use Illuminate\Support\Facades\DB;

class UpdateDocumentAction
{
    /**
     * Execute document/minutes update.
     */
    public function execute(Document $document, DocumentData $dto): Document
    {
        return DB::transaction(function () use ($document, $dto) {
            $isNotulen = $dto->type === 'notulen_rapat';

            $document->update([
                'title' => $dto->title,
                'document_number' => $dto->document_number,
                'description' => $dto->description,
                'document_date' => $dto->document_date,
                'type' => $dto->type,
                'notulen_meeting_date' => $isNotulen ? $dto->notulen_meeting_date : null,
                'notulen_attendees' => $isNotulen ? $dto->notulen_attendees : null,
                'notulen_notes' => $isNotulen ? $dto->notulen_notes : null,
                'file_path' => $dto->file_path,
            ]);
            return $document;
        });
    }
}
