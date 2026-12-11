<?php

declare(strict_types=1);

namespace App\Identity;

/**
 * Everything the game takes over from the login provider. Independent of claim names.
 */
final readonly class IdentityData
{
    /**
     * @param list<GroupData> $groups
     * @param list<string>    $roles  technical role names, e.g. "ROLE_TEACHER"
     */
    public function __construct(
        public string $userId,
        public ?string $givenName,
        public ?string $displayName,
        public array $groups,
        public array $roles,
    ) {
    }
}
