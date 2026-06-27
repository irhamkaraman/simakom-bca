<?php

namespace App\DTOs\Role;

readonly class RoleData
{
    public function __construct(
        public string $display_name,
        public ?string $description = null
    ) {}

    /**
     * Map from request parameters.
     */
    public static function fromArray(array $data): self
    {
        return new self(
            display_name: $data['display_name'],
            description: $data['description'] ?? null
        );
    }
}
