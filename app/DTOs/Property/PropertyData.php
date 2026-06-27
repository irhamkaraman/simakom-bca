<?php

namespace App\DTOs\Property;

readonly class PropertyData
{
    public function __construct(
        public string $block,
        public string $number,
        public string $status,
        public ?string $owner_name = null,
        public ?string $owner_phone = null,
        public ?string $electricity_meter = null,
        public ?string $water_meter = null,
        public ?int $surface_area = null,
        public ?int $building_area = null,
        public ?string $notes = null
    ) {}

    /**
     * Map from request parameters.
     */
    public static function fromArray(array $data): self
    {
        return new self(
            block: $data['block'],
            number: $data['number'],
            status: $data['status'],
            owner_name: $data['owner_name'] ?? null,
            owner_phone: $data['owner_phone'] ?? null,
            electricity_meter: $data['electricity_meter'] ?? null,
            water_meter: $data['water_meter'] ?? null,
            surface_area: isset($data['surface_area']) ? (int) $data['surface_area'] : null,
            building_area: isset($data['building_area']) ? (int) $data['building_area'] : null,
            notes: $data['notes'] ?? null
        );
    }
}
