<?php

namespace App\DTOs\User;

readonly class UserData
{
    public function __construct(
        public string $name,
        public string $email,
        public string $username,
        public string $role,
        public ?string $password = null
    ) {}

    /**
     * Map from request parameters.
     */
    public static function fromArray(array $data): self
    {
        return new self(
            name: $data['name'],
            email: $data['email'],
            username: $data['username'],
            role: $data['role'],
            password: $data['password'] ?? null
        );
    }
}
