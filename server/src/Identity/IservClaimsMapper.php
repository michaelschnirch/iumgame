<?php

declare(strict_types=1);

namespace App\Identity;

use Psr\Log\LoggerInterface;

/**
 * IServ profile. Claim names and structure as verified with the school IServ in the Klassenfahrten-App
 * (michaelschnirch/klassenfahrten-app, src/Iserv/IservClaimsMapper.php):
 * - "iserv:uuid":   user UUID ("uuid" is accepted as fallback)
 * - "iserv:groups": map with meaningless keys (or list) of {"id", "act": account name, "name": display name}
 * - "iserv:roles":  list of {"uuid", "id": technical name such as ROLE_TEACHER, "displayName"}.
 *
 * Unexpected structures result in "no groups"/"no roles" and a log entry without personal data.
 */
final readonly class IservClaimsMapper implements ClaimsMapperInterface
{
    public const array SCOPES = ['openid', 'profile', 'iserv:uuid', 'iserv:groups', 'iserv:roles'];

    public function __construct(private LoggerInterface $logger)
    {
    }

    public function scopes(): array
    {
        return self::SCOPES;
    }

    public function map(array $claims): IdentityData
    {
        $userId = ClaimSupport::string($claims, 'iserv:uuid') ?? ClaimSupport::string($claims, 'uuid');
        if (null === $userId) {
            $this->logger->warning('Login rejected: claims "iserv:uuid" and "uuid" are missing or empty.');

            throw new MissingUserIdException('The claims "iserv:uuid" and "uuid" are missing or empty.');
        }

        $groups = [];
        foreach ($this->entries($claims, 'iserv:groups', allowMap: true) as $entry) {
            $key = \is_array($entry) ? ClaimSupport::string($entry, 'act') : null;
            if (null === $key) {
                continue;
            }
            $groups[$key] ??= new GroupData($key, ClaimSupport::string($entry, 'name') ?? $key);
        }

        $roles = [];
        foreach ($this->entries($claims, 'iserv:roles') as $entry) {
            $id = \is_array($entry) ? ClaimSupport::string($entry, 'id') : null;
            if (null !== $id) {
                $roles[$id] = $id;
            }
        }

        return new IdentityData(
            userId: $userId,
            givenName: ClaimSupport::string($claims, 'given_name'),
            displayName: ClaimSupport::string($claims, 'name') ?? ClaimSupport::string($claims, 'preferred_username'),
            groups: array_values($groups),
            roles: array_values($roles),
        );
    }

    /**
     * @param array<string, mixed> $claims
     *
     * @return list<mixed>
     */
    private function entries(array $claims, string $claim, bool $allowMap = false): array
    {
        $value = $claims[$claim] ?? null;
        if (null === $value) {
            $this->logger->notice('IServ claim "{claim}" is missing; treating as empty.', ['claim' => $claim]);

            return [];
        }
        if (\is_array($value) && ($allowMap || array_is_list($value))) {
            return array_values($value);
        }
        // Log only the type, never the value: it may contain personal data.
        $this->logger->warning('IServ claim "{claim}" has an unexpected structure ({type}); treating as empty.', [
            'claim' => $claim,
            'type' => get_debug_type($value),
        ]);

        return [];
    }
}
