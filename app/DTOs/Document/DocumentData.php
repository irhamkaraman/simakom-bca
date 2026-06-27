<?php

namespace App\DTOs\Document;

readonly class DocumentData
{
    public function __construct(
        public string $title,
        public string $type,
        public string $document_date,
        public ?string $document_number = null,
        public ?string $description = null,
        public ?string $notulen_meeting_date = null,
        public ?string $notulen_attendees = null,
        public ?string $notulen_notes = null,
        public ?string $file_path = null,
        public ?int $author_id = null
    ) {}

    /**
     * Map from request parameters.
     */
    public static function fromArray(array $data, ?int $authorId = null): self
    {
        return new self(
            title: $data['title'],
            type: $data['type'],
            document_date: $data['document_date'],
            document_number: $data['document_number'] ?? null,
            description: $data['description'] ?? null,
            notulen_meeting_date: $data['notulen_meeting_date'] ?? null,
            notulen_attendees: $data['notulen_attendees'] ?? null,
            notulen_notes: $data['notulen_notes'] ?? null,
            file_path: $data['file_path'] ?? null,
            author_id: $authorId ?? ($data['author_id'] ?? null)
        );
    }
}
