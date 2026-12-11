<?php

declare(strict_types=1);

namespace App\Identity;

use Psr\Log\LoggerInterface;

/**
 * Generic profile for any OpenID Connect provider (other schools). Claim names come from configuration:
 * OIDC_CLAIM_USER_ID, OIDC_CLAIM_GROUPS, OIDC_CLAIM_ROLES, OIDC_SCOPES.
 *
 * Groups and roles may be a list of strings or a list of objects with "name"/"id" (common provider formats).
 */
final readonly class GenericClaimsMapper implements ClaimsMapperInterface
{
    /**
     * @param list<string> $scopes
     */
    public function __construct(
        private string $userIdClaim,
        private string $groupsClaim,
        private string $rolesClaim,
        private array $scopes,
        private LoggerInterface $logger,
    ) {
    }

    public function scopes(): array
    {
        $scopes = array_values(array_filter(array_map('trim', $this->scopes), static fn (string $s): bool => '' !== $s));

        return \in_array('openid', $scopes, true) ? $scopes : ['openid', ...$scopes];
    }

    public function map(array $claims): IdentityData
    {
        $userId = ClaimSupport::string($claims, $this->userIdClaim);
        if (null === $userId) {
            $this->logger->warning('Login rejected: user id claim "{claim}" is missing or empty.', ['claim' => $this->userIdClaim]);

            throw new MissingUserIdException(\sprintf('The claim "%s" is missing or empty.', $this->userIdClaim));
        }

        $groups = [];
        foreach ($this->names($claims, $this->groupsClaim) as [$key, $name]) {
            $groups[$key] ??= new GroupData($key, $name);
        }

        return new IdentityData(
            userId: $userId,
            givenName: ClaimSupport::string($claims, 'given_name'),
            displayName: ClaimSupport::string($claims, 'name') ?? ClaimSupport::string($claims, 'preferred_username'),
            groups: array_values($groups),
            roles: array_values(array_unique(array_map(static fn (array $n): string => $n[0], $this->names($claims, $this->rolesClaim)))),
        );
    }

    /**
     * @param array<string, mixed> $claims
     *
     * @return list<array{0: string, 1: string}> [key, display name]
     */
    private function names(array $claims, string $claim): array
    {
        if ('' === $claim || !\array_key_exists($claim, $claims)) {
            return [];
        }
        $value = $claims[$claim];
        if (\is_string($value)) {
            $value = [$value];
        }
        if (!\is_array($value)) {
            $this->logger->warning('Claim "{claim}" has an unexpected structure ({type}); treating as empty.', ['claim' => $claim, 'type' => get_debug_type($value)]);

            return [];
        }

        $out = [];
        foreach ($value as $entry) {
            if (\is_string($entry) && '' !== trim($entry)) {
                $out[] = [trim($entry), trim($entry)];
            } elseif (\is_array($entry)) {
                $key = ClaimSupport::string($entry, 'id') ?? ClaimSupport::string($entry, 'name');
                if (null !== $key) {
                    $out[] = [$key, ClaimSupport::string($entry, 'name') ?? $key];
                }
            }
        }

        return $out;
    }
}
