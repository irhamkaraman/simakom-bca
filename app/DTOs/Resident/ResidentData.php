<?php

namespace App\DTOs\Resident;

readonly class ResidentData
{
    public function __construct(
        public string $name,
        public string $nik,
        public ?string $phone,
        public string $status,
        public bool $is_head_of_family,
        public string $family_card_number,
        public string $gender,
        public ?int $property_id = null,
        public ?string $email = null,
        public ?string $username = null,
        public ?string $password = null,
        public ?string $role = 'warga'
    ) {}
}
