<?php

declare(strict_types=1);

namespace App\Security\Oidc;

use Drenso\OidcBundle\Model\OidcTokens;
use Drenso\OidcBundle\Model\OidcUserData;
use Drenso\OidcBundle\OidcJwtHelper;

/**
 * Reads the claims of a login as plain arrays: from the (already validated) ID token and from the userinfo response.
 *
 * Providers (e.g. IServ) do not document where they deliver which claim, so both sources are read and merged.
 */
final class OidcClaims
{
    private function __construct()
    {
    }

    /**
     * Claims of the ID token. The token has been validated by the OIDC bundle at this point.
     *
     * @return array<string, mixed>
     */
    public static function fromIdToken(OidcTokens $tokens): array
    {
        $claims = OidcJwtHelper::parseToken($tokens->getIdToken())->claims()->all();

        return array_map(
            static fn (mixed $value): mixed => $value instanceof \DateTimeInterface ? $value->getTimestamp() : $value,
            $claims,
        );
    }

    /**
     * Claims of the userinfo response.
     *
     * OidcUserData offers no way to list all claims, so the stored data is read via reflection.
     * Covered by OidcClaimsTest, which fails if the bundle changes its internals.
     *
     * @return array<string, mixed>
     */
    public static function fromUserInfo(OidcUserData $userData): array
    {
        $property = new \ReflectionProperty(OidcUserData::class, 'userData');
        $data = $property->getValue($userData);

        if (!\is_object($data)) {
            return [];
        }

        $claims = [];
        foreach (get_object_vars($data) as $name => $value) {
            $claims[(string) $name] = $value;
        }

        return $claims;
    }

    /**
     * Merges both sources. Userinfo wins for claims present in both, except registered JWT claims.
     *
     * @param array<string, mixed> $idTokenClaims
     * @param array<string, mixed> $userInfoClaims
     *
     * @return array<string, mixed>
     */
    public static function merge(array $idTokenClaims, array $userInfoClaims): array
    {
        $merged = $idTokenClaims;
        foreach ($userInfoClaims as $name => $value) {
            if (null === $value || \in_array($name, ['iss', 'aud', 'exp', 'iat', 'nbf', 'nonce'], true)) {
                continue;
            }
            $merged[$name] = $value;
        }

        return $merged;
    }
}
