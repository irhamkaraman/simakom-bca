<?php

namespace App\Actions\Document;

use App\Models\Document;
use Illuminate\Support\Facades\DB;

class DeleteDocumentAction
{
    /**
     * Execute document delete.
     */
    public function execute(Document $document): void
    {
        DB::transaction(function () use ($document) {
            $document->delete();
        });
    }
}
