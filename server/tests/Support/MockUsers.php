<?php

declare(strict_types=1);

namespace App\Tests\Support;

/**
 * Synthetic users of the mock OIDC server, read from docker/mock-oidc/users.json.
 */
final class MockUsers
{
    public const string FILE = __DIR__.'/../../docker/mock-oidc/users.json';

    /**
     * @return array<string, array{description: string, claims: array<string, mixed>}>
     */
    public static function all(): array
    {
        /** @var array<string, array{description: string, claims: array<string, mixed>}> $users */
        $users = json_decode((string) file_get_contents(self::FILE), true, flags: \JSON_THROW_ON_ERROR);

        return $users;
    }

    /**
     * @return array<string, mixed>
     */
    public static function claims(string $username): array
    {
        return ['sub' => $username, ...self::all()[$username]['claims']];
    }
}
